import { useState } from "react";
import { format, isToday, isPast, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { 
  Phone, Users, MapPin, FileText, RotateCcw, MoreHorizontal, 
  CheckCircle2, Clock, AlertTriangle, Plus, Trash2, Pencil
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTasks, useCompleteTask, useDeleteTask, Task } from "@/hooks/useTasks";
import { TaskDialog } from "./TaskDialog";
import { useAuth } from "@/hooks/useAuth";

const taskTypeIcons = {
  call: Phone,
  meeting: Users,
  visit: MapPin,
  follow_up: RotateCcw,
  document: FileText,
  other: Clock,
};

const taskTypeLabels = {
  call: "Ligação",
  meeting: "Reunião",
  visit: "Visita",
  follow_up: "Follow-up",
  document: "Documento",
  other: "Outro",
};

const priorityColors = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  high: "bg-red-500/10 text-red-600 border-red-500/20",
};

type TaskStatus = "pending" | "overdue" | "completed";

interface TaskListProps {
  leadId?: string;
  showHeader?: boolean;
  maxItems?: number;
  filterStatus?: TaskStatus;
}

export function TaskList({ leadId, showHeader = true, maxItems, filterStatus }: TaskListProps) {
  const { data: tasks, isLoading } = useTasks(leadId);
  const completeTask = useCompleteTask();
  const deleteTask = useDeleteTask();
  const { isAdmin } = useAuth();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const getTaskStatus = (task: Task): TaskStatus => {
    if (task.status === "completed") return "completed";
    if (!task.due_date) return "pending";
    const dueDate = parseISO(task.due_date);
    if (isPast(dueDate) && !isToday(dueDate)) return "overdue";
    return "pending";
  };

  // Filter tasks based on status
  const filteredTasks = tasks?.filter(t => {
    const status = getTaskStatus(t);
    if (filterStatus) {
      return status === filterStatus;
    }
    // Default: show pending tasks only (not overdue, not completed)
    return status === "pending";
  }) || [];

  const displayTasks = maxItems ? filteredTasks.slice(0, maxItems) : filteredTasks;

  const handleEdit = (task: Task) => {
    setSelectedTask(task);
    setDialogOpen(true);
  };

  const handleComplete = async (taskId: string) => {
    await completeTask.mutateAsync(taskId);
  };

  const handleDelete = async (taskId: string) => {
    if (confirm("Tem certeza que deseja excluir esta tarefa?")) {
      await deleteTask.mutateAsync(taskId);
    }
  };

  const handleNewTask = () => {
    setSelectedTask(null);
    setDialogOpen(true);
  };

  if (isLoading) {
    return (
      <Card className="bg-navy-900 border-navy-800">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-navy-700 rounded w-3/4"></div>
            <div className="h-4 bg-navy-700 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-navy-900 border-navy-800">
        {showHeader && (
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg text-white">Tarefas Pendentes</CardTitle>
            <Button 
              size="sm" 
              onClick={handleNewTask}
              className="bg-secondary hover:bg-secondary/90 text-primary"
            >
              <Plus className="h-4 w-4 mr-1" />
              Nova Tarefa
            </Button>
          </CardHeader>
        )}
        <CardContent className={showHeader ? "" : "pt-6"}>
          {displayTasks.length === 0 ? (
            <div className="text-center py-8 text-navy-400">
              <Clock className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p>Nenhuma tarefa {filterStatus === "overdue" ? "atrasada" : filterStatus === "completed" ? "concluída" : "pendente"}</p>
              {!filterStatus && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-4 border-navy-600 text-white hover:bg-secondary hover:text-primary" 
                  onClick={handleNewTask}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Criar Tarefa
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {displayTasks.map((task) => {
                const Icon = taskTypeIcons[task.task_type];
                const status = getTaskStatus(task);

                return (
                  <div
                    key={task.id}
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                      status === "overdue"
                        ? "border-red-500/30 bg-red-500/5"
                        : status === "completed"
                        ? "border-green-500/30 bg-green-500/5 opacity-75"
                        : isToday(task.due_date ? parseISO(task.due_date) : new Date(0))
                        ? "border-yellow-500/30 bg-yellow-500/5"
                        : "border-navy-700 bg-navy-800/30"
                    }`}
                  >
                    {status !== "completed" ? (
                      <button
                        onClick={() => handleComplete(task.id)}
                        className="mt-0.5 text-navy-400 hover:text-green-500 transition-colors"
                        title="Marcar como concluída"
                      >
                        <CheckCircle2 className="h-5 w-5" />
                      </button>
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className="h-4 w-4 text-navy-400" />
                        <span className={`font-medium truncate text-white ${status === "completed" ? "line-through" : ""}`}>
                          {task.title}
                        </span>
                        {status !== "completed" && (
                          <Badge variant="outline" className={priorityColors[task.priority]}>
                            {task.priority === "high" ? "Alta" : task.priority === "medium" ? "Média" : "Baixa"}
                          </Badge>
                        )}
                        {status === "overdue" && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Atrasada
                          </Badge>
                        )}
                      </div>

                      {task.description && (
                        <p className="text-sm text-navy-400 truncate mb-1">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center gap-2 text-xs text-navy-500">
                        <Badge variant="secondary" className="text-xs bg-navy-700 text-navy-300">
                          {taskTypeLabels[task.task_type]}
                        </Badge>
                        {task.due_date && (
                          <span className={`flex items-center gap-1 ${
                            status === "overdue" ? "text-red-500" : 
                            isToday(parseISO(task.due_date)) ? "text-yellow-500" : ""
                          }`}>
                            {format(parseISO(task.due_date), "dd/MM", { locale: ptBR })}
                            {task.due_time && ` às ${task.due_time}`}
                          </span>
                        )}
                        {status === "completed" && task.completed_at && (
                          <span className="text-green-500">
                            Concluída em {format(parseISO(task.completed_at), "dd/MM", { locale: ptBR })}
                          </span>
                        )}
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-navy-700">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-navy-800 border-navy-700">
                        {status !== "completed" && (
                          <>
                            <DropdownMenuItem 
                              onClick={() => handleEdit(task)}
                              className="text-white hover:bg-secondary hover:text-primary cursor-pointer"
                            >
                              <Pencil className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleComplete(task.id)}
                              className="text-white hover:bg-secondary hover:text-primary cursor-pointer"
                            >
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Marcar como Concluída
                            </DropdownMenuItem>
                          </>
                        )}
                        <DropdownMenuItem 
                          onClick={() => handleDelete(task.id)}
                          className="text-red-400 hover:bg-red-500/20 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })}

              {maxItems && filteredTasks.length > maxItems && (
                <p className="text-sm text-center text-navy-400 pt-2">
                  +{filteredTasks.length - maxItems} tarefas
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={selectedTask}
        leadId={leadId}
      />
    </>
  );
}
