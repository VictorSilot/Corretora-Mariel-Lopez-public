import { motion } from "framer-motion";
import { Shield, Lock, Eye, FileText, UserCheck, Bell } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";

export default function PrivacyPolicy() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-primary py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-secondary/20 mb-6">
              <Shield className="h-8 w-8 text-secondary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
              Política de <span className="text-gradient-gold">Privacidade</span>
            </h1>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto">
              Seu direito à privacidade é nossa prioridade. Saiba como tratamos seus dados.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-12">
            {/* Introduction */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="prose prose-lg max-w-none"
            >
              <p className="text-muted-foreground leading-relaxed">
                A <strong className="text-foreground">Corretora Mariel López</strong> está comprometida com a proteção da privacidade e dos dados pessoais de todos os usuários de nosso site e serviços. Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e protegemos suas informações, em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).
              </p>
              <p className="text-sm text-muted-foreground">
                Última atualização: Janeiro de 2026
              </p>
            </motion.div>

            {/* Section 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-card rounded-2xl border border-border/50 p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  1. Dados que Coletamos
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>Podemos coletar os seguintes tipos de dados pessoais:</p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Dados de identificação:</strong> nome completo, CPF, RG, data de nascimento</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Dados de contato:</strong> e-mail, telefone, WhatsApp, endereço</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Dados de navegação:</strong> páginas visitadas, tempo de permanência, cookies</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Preferências imobiliárias:</strong> imóveis favoritos, buscas realizadas</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Section 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-card rounded-2xl border border-border/50 p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <Eye className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  2. Como Usamos seus Dados
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>Utilizamos seus dados pessoais para as seguintes finalidades:</p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Fornecer e melhorar nossos serviços de corretagem imobiliária</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Entrar em contato sobre imóveis de seu interesse</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Personalizar sua experiência no site e recomendações</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Cumprir obrigações legais e contratuais</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Enviar comunicações sobre novidades e oportunidades (com seu consentimento)</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Section 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-card rounded-2xl border border-border/50 p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <Lock className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  3. Proteção e Segurança
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Adotamos medidas técnicas e organizacionais apropriadas para proteger seus dados pessoais contra acesso não autorizado, alteração, divulgação ou destruição, incluindo:
                </p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Criptografia de dados em trânsito e em repouso</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Controles de acesso restritos e autenticação segura</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Monitoramento contínuo de segurança</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Backups regulares e plano de recuperação de desastres</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Section 4 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-card rounded-2xl border border-border/50 p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <UserCheck className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  4. Seus Direitos (LGPD)
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>De acordo com a LGPD, você tem os seguintes direitos:</p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Confirmação e acesso:</strong> saber se tratamos seus dados e acessá-los</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Correção:</strong> solicitar a correção de dados incompletos ou incorretos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Eliminação:</strong> pedir a exclusão de dados desnecessários ou excessivos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Portabilidade:</strong> receber seus dados em formato estruturado</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Revogação:</strong> revogar seu consentimento a qualquer momento</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Section 5 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-card rounded-2xl border border-border/50 p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  5. Contato
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Para exercer seus direitos ou esclarecer dúvidas sobre esta política, entre em contato conosco:
                </p>
                <div className="bg-primary/5 rounded-lg p-4">
                  <p><strong className="text-foreground">Corretora Mariel López</strong></p>
                  <p>E-mail: privacidade@mariellopez.com.br</p>
                  <p>Telefone: (67) 99204-0452</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
