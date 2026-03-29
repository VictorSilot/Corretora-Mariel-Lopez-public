import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  Users,
  TrendingUp,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Phone,
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import AdminLayout from '@/components/admin/AdminLayout';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type Lead = Tables<'leads'>;
type Property = Tables<'properties'>;
type Task = Tables<'tasks'>;

interface DashboardStats {
  totalProperties: number;
  activeProperties: number;
  totalLeads: number;
  hotLeads: number;
  monthlyLeads: number;
  conversionRate: number;
}

const statusColors: Record<string, string> = {
  novo: 'bg-blue-500/20 text-blue-400',
  contatado: 'bg-yellow-500/20 text-yellow-400',
  visita_agendada: 'bg-purple-500/20 text-purple-400',
  negociacao: 'bg-orange-500/20 text-orange-400',
  venda_fechada: 'bg-green-500/20 text-green-400',
  perdido: 'bg-red-500/20 text-red-400',
};

const statusLabels: Record<string, string> = {
  novo: 'Novo',
  contatado: 'Contatado',
  visita_agendada: 'Visita Agendada',
  negociacao: 'Negociação',
  venda_fechada: 'Venda Fechada',
  perdido: 'Perdido',
};

const temperatureColors: Record<string, string> = {
  quente: 'text-red-400',
  morno: 'text-yellow-400',
  frio: 'text-blue-400',
};

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProperties: 0,
    activeProperties: 0,
    totalLeads: 0,
    hotLeads: 0,
    monthlyLeads: 0,
    conversionRate: 0,
  });
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch properties count
      const { count: totalProperties } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true });

      const { count: activeProperties } = await supabase
        .from('properties')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'disponivel');

      // Fetch leads count
      const { count: totalLeads } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true });

      const { count: hotLeads } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('temperature', 'quente');

      // Calculate monthly leads
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count: monthlyLeads } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startOfMonth.toISOString());

      // Calculate conversion rate
      const { count: closedDeals } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'venda_fechada');

      const conversionRate = totalLeads ? ((closedDeals || 0) / totalLeads) * 100 : 0;

      setStats({
        totalProperties: totalProperties || 0,
        activeProperties: activeProperties || 0,
        totalLeads: totalLeads || 0,
        hotLeads: hotLeads || 0,
        monthlyLeads: monthlyLeads || 0,
        conversionRate: Math.round(conversionRate * 10) / 10,
      });

      // Fetch recent leads
      const { data: leads } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentLeads(leads || []);

      // Fetch upcoming tasks
      const { data: tasks } = await supabase
        .from('tasks')
        .select('*')
        .neq('status', 'completed')
        .order('due_date', { ascending: true })
        .limit(5);

      setUpcomingTasks(tasks || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskComplete = async (taskId: string) => {
    try {
      await supabase
        .from('tasks')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', taskId);
      
      setUpcomingTasks(upcomingTasks.filter(t => t.id !== taskId));
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const getTaskDateLabel = (dueDate: string | null) => {
    if (!dueDate) return null;
    const date = parseISO(dueDate);
    if (isToday(date)) return { label: 'Hoje', color: 'text-yellow-400' };
    if (isTomorrow(date)) return { label: 'Amanhã', color: 'text-blue-400' };
    if (isPast(date)) return { label: 'Atrasada', color: 'text-red-400' };
    return { label: format(date, "dd 'de' MMM", { locale: ptBR }), color: 'text-navy-400' };
  };

  const taskTypeIcons: Record<string, string> = {
    call: '📞',
    meeting: '🤝',
    visit: '🏠',
    email: '📧',
    document: '📄',
    follow_up: '🔄',
  };

  const statCards = [
    {
      title: 'Total de Imóveis',
      value: stats.totalProperties,
      subtitle: `${stats.activeProperties} disponíveis`,
      icon: Home,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
    },
    {
      title: 'Total de Leads',
      value: stats.totalLeads,
      subtitle: `${stats.hotLeads} leads quentes`,
      icon: Users,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
    },
    {
      title: 'Leads do Mês',
      value: stats.monthlyLeads,
      subtitle: 'Novos leads este mês',
      icon: Calendar,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20',
    },
    {
      title: 'Taxa de Conversão',
      value: `${stats.conversionRate}%`,
      subtitle: 'Leads → Vendas',
      icon: TrendingUp,
      color: 'text-gold-400',
      bgColor: 'bg-gold-500/20',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Dashboard</h1>
          <p className="text-navy-400">Visão geral do seu negócio</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-navy-900 border-navy-800">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-navy-400">{stat.title}</p>
                      <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                      <p className="text-xs text-navy-500 mt-1">{stat.subtitle}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                      <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Recent Leads */}
        <Card className="bg-navy-900 border-navy-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Leads Recentes</CardTitle>
              <CardDescription className="text-navy-400">
                Últimos leads cadastrados no sistema
              </CardDescription>
            </div>
            <Button asChild variant="ghost" className="text-gold-500 hover:text-gold-400">
              <Link to="/admin/leads">
                Ver todos
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-navy-800 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : recentLeads.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-navy-700 mx-auto mb-3" />
                <p className="text-navy-400">Nenhum lead cadastrado ainda</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between p-4 bg-navy-800/50 rounded-lg hover:bg-navy-800 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full bg-navy-700 flex items-center justify-center ${
                          temperatureColors[lead.temperature || 'morno']
                        }`}
                      >
                        {lead.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-white">{lead.name}</p>
                        <p className="text-sm text-navy-400">{lead.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={statusColors[lead.status]}>
                        {statusLabels[lead.status]}
                      </Badge>
                      <div className="flex gap-2">
                        <a
                          href={`tel:${lead.phone}`}
                          className="p-2 text-navy-400 hover:text-white hover:bg-navy-700 rounded-lg transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                        <a
                          href={`https://wa.me/${lead.whatsapp || lead.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-navy-400 hover:text-green-400 hover:bg-navy-700 rounded-lg transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Tasks Widget */}
        <Card className="bg-navy-900 border-navy-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Próximas Tarefas</CardTitle>
              <CardDescription className="text-navy-400">
                Atividades e follow-ups pendentes
              </CardDescription>
            </div>
            <Button asChild variant="ghost" className="text-gold-500 hover:text-gold-400">
              <Link to="/admin/tarefas">
                Ver todas
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-navy-800 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : upcomingTasks.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-green-500/30 mx-auto mb-3" />
                <p className="text-navy-400">Nenhuma tarefa pendente</p>
                <p className="text-navy-500 text-sm">Você está em dia! 🎉</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingTasks.map((task) => {
                  const dateInfo = getTaskDateLabel(task.due_date);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-4 bg-navy-800/50 rounded-lg hover:bg-navy-800 transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <Checkbox
                          checked={task.status === 'completed'}
                          onCheckedChange={() => toggleTaskComplete(task.id)}
                          className="border-navy-600"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{taskTypeIcons[task.task_type || 'call'] || '📋'}</span>
                            <p className="font-medium text-white">{task.title}</p>
                          </div>
                          {task.description && (
                            <p className="text-sm text-navy-400 line-clamp-1">{task.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {dateInfo && (
                          <div className="flex items-center gap-1">
                            {dateInfo.label === 'Atrasada' ? (
                              <AlertCircle className={`w-4 h-4 ${dateInfo.color}`} />
                            ) : (
                              <Clock className={`w-4 h-4 ${dateInfo.color}`} />
                            )}
                            <span className={`text-sm ${dateInfo.color}`}>{dateInfo.label}</span>
                          </div>
                        )}
                        {task.due_time && (
                          <Badge variant="outline" className="border-navy-700 text-navy-400">
                            {task.due_time}
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
