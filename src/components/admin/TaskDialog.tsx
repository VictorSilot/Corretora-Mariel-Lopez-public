import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Calendar, Clock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateTask, useUpdateTask, Task } from "@/hooks/useTasks";

const formSchema = z.object({
  title: z.string().min(3, "Título deve ter pelo menos 3 caracteres"),
  description: z.string().optional(),
  due_date: z.string().optional(),
  due_time: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]),
  task_type: z.enum(["call", "meeting", "visit", "follow_up", "document", "other"]),
});

type FormData = z.infer<typeof formSchema>;

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  leadId?: string | null;
  onSuccess?: () => void;
}

const taskTypeLabels = {
  call: "Ligação",
  meeting: "Reunião",
  visit: "Visita",
  follow_up: "Follow-up",
  document: "Documento",
  other: "Outro",
};

const priorityLabels = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export function TaskDialog({ open, onOpenChange, task, leadId, onSuccess }: TaskDialogProps) {
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const [saving, setSaving] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      due_date: "",
      due_time: "",
      priority: "medium",
      task_type: "call",
    },
  });

  useEffect(() => {
    if (task) {
      form.reset({
        title: task.title,
        description: task.description || "",
        due_date: task.due_date ? task.due_date.split("T")[0] : "",
        due_time: task.due_time || "",
        priority: task.priority,
        task_type: task.task_type,
      });
    } else {
      form.reset({
        title: "",
        description: "",
        due_date: "",
        due_time: "",
        priority: "medium",
        task_type: "call",
      });
    }
  }, [task, form, open]);

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      const taskData = {
        title: data.title,
        description: data.description || null,
        due_date: data.due_date ? new Date(data.due_date).toISOString() : null,
        due_time: data.due_time || null,
        priority: data.priority,
        task_type: data.task_type,
        lead_id: leadId || null,
        assigned_to: null,
        status: "pending" as const,
      };

      if (task) {
        await updateTask.mutateAsync({ id: task.id, ...taskData });
      } else {
        await createTask.mutateAsync(taskData);
      }

      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error("Error saving task:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-navy-900 border-navy-700 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">{task ? "Editar Tarefa" : "Nova Tarefa"}</DialogTitle>
          <DialogDescription className="text-navy-400">
            {task ? "Atualize as informações da tarefa." : "Crie uma nova tarefa ou lembrete."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-navy-200">Título</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Ex: Ligar para cliente" 
                      className="bg-navy-800 border-navy-700 text-white placeholder:text-navy-500"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-navy-200">Descrição</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Detalhes da tarefa..." 
                      className="bg-navy-800 border-navy-700 text-white placeholder:text-navy-500 min-h-20"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="task_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-navy-200">Tipo</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-navy-800 border-navy-700">
                        {Object.entries(taskTypeLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-navy-200">Prioridade</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-navy-800 border-navy-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-navy-800 border-navy-700">
                        {Object.entries(priorityLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="due_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-navy-200">
                      <Calendar className="h-4 w-4" />
                      Data
                    </FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        className="bg-navy-800 border-navy-700 text-white"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="due_time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-navy-200">
                      <Clock className="h-4 w-4" />
                      Hora
                    </FormLabel>
                    <FormControl>
                      <Input 
                        type="time" 
                        className="bg-navy-800 border-navy-700 text-white"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-navy-700">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => onOpenChange(false)}
                className="text-navy-300 hover:text-white hover:bg-navy-800"
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={saving}
                className="bg-gold-500 hover:bg-gold-600 text-navy-900"
              >
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {task ? "Salvar Tarefa" : "Criar Tarefa"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
