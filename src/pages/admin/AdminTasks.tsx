import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, CheckCircle2, Clock, AlertTriangle, Trash2, MoreHorizontal } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTasks, useCompleteTask, useDeleteTask, Task } from "@/hooks/useTasks";
import { TaskDialog } from "@/components/admin/TaskDialog";
import { TaskList } from "@/components/admin/TaskList";
import { format, parseISO, isToday, isPast, isFuture } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AdminTasks() {
  const { data: tasks, isLoading } = useTasks();
  const completeTask = useCompleteTask();
  const deleteTask = useDeleteTask();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");

  const getTaskStatus = (task: Task) => {
    if (task.status === "completed") return "completed";
    if (!task.due_date) return "pending";
    const dueDate = parseISO(task.due_date);
    if (isPast(dueDate) && !isToday(dueDate)) return "overdue";
    return "pending";
  };

  const pendingTasks = tasks?.filter(t => getTaskStatus(t) === "pending") || [];
  const overdueTasks = tasks?.filter(t => getTaskStatus(t) === "overdue") || [];
  const completedTasks = tasks?.filter(t => getTaskStatus(t) === "completed") || [];
  
  const todayTasks = tasks?.filter(t => 
    t.status !== "completed" && t.due_date && isToday(parseISO(t.due_date))
  ) || [];

  const handleComplete = async (taskId: string) => {
    await completeTask.mutateAsync(taskId);
  };

  const handleDelete = async (taskId: string) => {
    if (confirm("Tem certeza que deseja excluir esta tarefa?")) {
      await deleteTask.mutateAsync(taskId);
    }
  };

  const stats = [
    { 
      label: "Pendentes", 
      value: pendingTasks.length, 
      icon: Clock,
      color: "text-yellow-500"
    },
    { 
      label: "Atrasadas", 
      value: overdueTasks.length, 
      icon: AlertTriangle,
      color: "text-red-500"
    },
    { 
      label: "Hoje", 
      value: todayTasks.length, 
      icon: Clock,
      color: "text-blue-500"
    },
    { 
      label: "Concluídas", 
      value: completedTasks.length, 
      icon: CheckCircle2,
      color: "text-green-500"
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Tarefas</h1>
            <p className="text-navy-400">
              Gerencie suas atividades e lembretes
            </p>
          </div>
          <Button 
            onClick={() => setDialogOpen(true)}
            className="bg-secondary hover:bg-secondary/90 text-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Tarefa
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-navy-900 border-navy-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-navy-400">{stat.label}</p>
                        <p className="text-2xl font-bold text-white">{stat.value}</p>
                      </div>
                      <Icon className={`h-8 w-8 ${stat.color}`} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Tasks Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-navy-900 border-navy-800">
            <TabsTrigger value="pending" className="gap-2 data-[state=active]:bg-secondary data-[state=active]:text-primary">
              <Clock className="h-4 w-4" />
              Pendentes
              {pendingTasks.length > 0 && (
                <Badge variant="secondary" className="ml-1 bg-navy-700 text-white">
                  {pendingTasks.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="overdue" className="gap-2 data-[state=active]:bg-secondary data-[state=active]:text-primary">
              <AlertTriangle className="h-4 w-4" />
              Atrasadas
              {overdueTasks.length > 0 && (
                <Badge variant="destructive" className="ml-1">
                  {overdueTasks.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2 data-[state=active]:bg-secondary data-[state=active]:text-primary">
              <CheckCircle2 className="h-4 w-4" />
              Concluídas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-4">
            <TaskList showHeader={false} filterStatus="pending" />
          </TabsContent>

          <TabsContent value="overdue" className="mt-4">
            <TaskList showHeader={false} filterStatus="overdue" />
          </TabsContent>

          <TabsContent value="completed" className="mt-4">
            <TaskList showHeader={false} filterStatus="completed" />
          </TabsContent>
        </Tabs>
      </div>

      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </AdminLayout>
  );
}
