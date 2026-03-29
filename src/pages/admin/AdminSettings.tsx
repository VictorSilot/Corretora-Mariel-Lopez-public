import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Save, Loader2, Building2, Phone, Mail, MapPin, Clock, User, FileText, Image, Instagram, Facebook, Linkedin, Award, Upload, Scale, X } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCompanySettings, useUpdateCompanySetting } from "@/hooks/useCompanySettings";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

// TikTok icon component
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

interface SettingField {
  key: string;
  label: string;
  icon: React.ElementType;
  placeholder: string;
  type?: string;
  multiline?: boolean;
}

const contactFields: SettingField[] = [
  { key: "company_name", label: "Nome Comercial", icon: Building2, placeholder: "Corretora Mariel López" },
  { key: "creci", label: "Registro CRECI", icon: Award, placeholder: "CRECI-MS 12345-J" },
  { key: "cnai", label: "Registro CNAI", icon: Scale, placeholder: "CNAI 54321" },
  { key: "phone", label: "Telefone", icon: Phone, placeholder: "(00) 00000-0000" },
  { key: "whatsapp", label: "WhatsApp", icon: Phone, placeholder: "00000000000" },
  { key: "email", label: "E-mail", icon: Mail, placeholder: "contato@empresa.com", type: "email" },
  { key: "address", label: "Endereço", icon: MapPin, placeholder: "Rua, número - Cidade, Estado" },
  { key: "business_hours", label: "Horário de Funcionamento", icon: Clock, placeholder: "Seg-Sex: 8h-18h" },
];

const socialFields: SettingField[] = [
  { key: "instagram", label: "Instagram", icon: Instagram, placeholder: "https://instagram.com/seuusuario" },
  { key: "facebook", label: "Facebook", icon: Facebook, placeholder: "https://facebook.com/suapagina" },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin, placeholder: "https://linkedin.com/in/seuperfil" },
  { key: "tiktok", label: "TikTok", icon: TikTokIcon as React.ElementType, placeholder: "https://tiktok.com/@seuusuario" },
];

const aboutFields: SettingField[] = [
  { key: "about_title", label: "Título da Seção", icon: FileText, placeholder: "Conheça Mariel López" },
  { key: "about_text", label: "Texto Principal", icon: User, placeholder: "Escreva sobre você, sua trajetória e forma de trabalhar...", multiline: true },
  { key: "about_secondary", label: "Texto Complementar", icon: FileText, placeholder: "Valores, diferenciais, etc.", multiline: true },
];

export default function AdminSettings() {
  const { isAdmin } = useAuth();
  const { data: settingsData, isLoading } = useCompanySettings();
  const updateSetting = useUpdateCompanySetting();
  
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (settingsData?.settings) {
      setFormData(settingsData.settings);
    }
  }, [settingsData]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Formato inválido",
        description: "Use JPG, PNG, WebP ou GIF.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Arquivo muito grande",
        description: "O tamanho máximo é 5MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadingPhoto(true);
    try {
      // Generate unique filename
      const ext = file.name.split('.').pop();
      const fileName = `about-photo-${Date.now()}.${ext}`;
      const filePath = `broker/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('company-assets')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('company-assets')
        .getPublicUrl(filePath);

      // Update form data
      handleChange('about_image', publicUrl);

      toast({
        title: "Foto enviada",
        description: "A foto foi enviada com sucesso. Salve para aplicar.",
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Erro no upload",
        description: "Não foi possível enviar a foto.",
        variant: "destructive",
      });
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemovePhoto = () => {
    handleChange('about_image', '');
  };

  // Only admins can access settings
  if (!isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const originalSettings = settingsData?.settings || {};
      const changedKeys = Object.keys(formData).filter(
        key => formData[key] !== originalSettings[key]
      );

      for (const key of changedKeys) {
        await updateSetting.mutateAsync({ key, value: formData[key] });
      }

      toast({
        title: "Configurações salvas",
        description: "As alterações foram aplicadas com sucesso.",
      });
      setHasChanges(false);
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
            <p className="text-muted-foreground">
              Gerencie as informações da empresa exibidas no site
            </p>
          </div>
          <Button onClick={handleSave} disabled={!hasChanges || saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Salvar Alterações
          </Button>
        </div>

        {/* Tabs for different sections */}
        <Tabs defaultValue="contact" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="contact" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Dados de Contato</span>
              <span className="sm:hidden">Contato</span>
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2">
              <Instagram className="h-4 w-4" />
              <span className="hidden sm:inline">Redes Sociais</span>
              <span className="sm:hidden">Social</span>
            </TabsTrigger>
            <TabsTrigger value="about" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Sobre Mim</span>
              <span className="sm:hidden">Sobre</span>
            </TabsTrigger>
          </TabsList>

          {/* Contact Info Tab */}
          <TabsContent value="contact">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Dados da Empresa</CardTitle>
                      <CardDescription>
                        Estas informações são exibidas no site público e nos botões de contato
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    {contactFields.map((field) => {
                      const Icon = field.icon;
                      return (
                        <div key={field.key} className="space-y-2">
                          <Label htmlFor={field.key} className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            {field.label}
                          </Label>
                          <Input
                            id={field.key}
                            type={field.type || "text"}
                            value={formData[field.key] || ""}
                            onChange={(e) => handleChange(field.key, e.target.value)}
                            placeholder={field.placeholder}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Preview */}
                  <div className="border-t pt-6">
                    <h4 className="text-sm font-medium mb-4">Pré-visualização</h4>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {contactFields.slice(0, 6).map((field) => {
                        const Icon = field.icon;
                        return (
                          <div key={field.key} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                            <Icon className="h-5 w-5 text-secondary" />
                            <div>
                              <p className="text-xs text-muted-foreground">{field.label}</p>
                              <p className="text-sm font-medium truncate">
                                {formData[field.key] || "Não definido"}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Social Media Tab */}
          <TabsContent value="social">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <Instagram className="h-5 w-5 text-secondary" />
                    </div>
                    <div>
                      <CardTitle>Redes Sociais</CardTitle>
                      <CardDescription>
                        Links para suas redes sociais que aparecerão no rodapé do site
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    {socialFields.map((field) => {
                      const Icon = field.icon;
                      return (
                        <div key={field.key} className="space-y-2">
                          <Label htmlFor={field.key} className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            {field.label}
                          </Label>
                          <Input
                            id={field.key}
                            type="url"
                            value={formData[field.key] || ""}
                            onChange={(e) => handleChange(field.key, e.target.value)}
                            placeholder={field.placeholder}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Deixe em branco os campos das redes que você não utiliza.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* About Me Tab */}
          <TabsContent value="about">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-secondary" />
                    </div>
                    <div>
                      <CardTitle>Seção "Sobre Mim"</CardTitle>
                      <CardDescription>
                        Personalize a seção sobre você que aparece no site público
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Photo Upload Section */}
                  <div className="space-y-4">
                    <Label className="flex items-center gap-2">
                      <Image className="h-4 w-4 text-muted-foreground" />
                      Foto de Perfil
                    </Label>
                    
                    <div className="flex items-start gap-6">
                      {/* Preview */}
                      <div className="relative">
                        {formData.about_image ? (
                          <div className="relative w-32 h-32 rounded-xl overflow-hidden border shadow-sm">
                            <img
                              src={formData.about_image}
                              alt="Foto de perfil"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://via.placeholder.com/128?text=Erro";
                              }}
                            />
                            <button
                              type="button"
                              onClick={handleRemovePhoto}
                              className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/80 transition-colors"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="w-32 h-32 rounded-xl border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/50">
                            <User className="h-12 w-12 text-muted-foreground/50" />
                          </div>
                        )}
                      </div>

                      {/* Upload Button */}
                      <div className="flex-1 space-y-3">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingPhoto}
                          className="w-full sm:w-auto"
                        >
                          {uploadingPhoto ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <Upload className="h-4 w-4 mr-2" />
                          )}
                          {uploadingPhoto ? "Enviando..." : "Escolher Foto"}
                        </Button>
                        <p className="text-xs text-muted-foreground">
                          JPG, PNG, WebP ou GIF. Máximo 5MB.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Text Fields */}
                  <div className="grid gap-6 border-t pt-6">
                    {aboutFields.map((field) => {
                      const Icon = field.icon;
                      return (
                        <div key={field.key} className="space-y-2">
                          <Label htmlFor={field.key} className="flex items-center gap-2">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                            {field.label}
                          </Label>
                          {field.multiline ? (
                            <Textarea
                              id={field.key}
                              value={formData[field.key] || ""}
                              onChange={(e) => handleChange(field.key, e.target.value)}
                              placeholder={field.placeholder}
                              rows={field.key === "about_text" ? 8 : 3}
                              className="resize-none"
                            />
                          ) : (
                            <Input
                              id={field.key}
                              type={field.type || "text"}
                              value={formData[field.key] || ""}
                              onChange={(e) => handleChange(field.key, e.target.value)}
                              placeholder={field.placeholder}
                            />
                          )}
                          {field.key === "about_text" && (
                            <p className="text-xs text-muted-foreground">
                              Dica: Use parágrafos separados por linha em branco para melhor formatação.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>

        {/* Unsaved Changes Warning */}
        {hasChanges && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-secondary/10 border border-secondary/20 rounded-lg p-4"
          >
            <p className="text-sm text-secondary">
              Você tem alterações não salvas. Clique em "Salvar Alterações" para aplicar.
            </p>
          </motion.div>
        )}
      </div>
    </AdminLayout>
  );
}
