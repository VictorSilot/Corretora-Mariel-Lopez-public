import { motion } from "framer-motion";
import { FileText, CheckCircle, AlertTriangle, Scale, Users, Building2 } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";

export default function TermsOfUse() {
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
              <FileText className="h-8 w-8 text-secondary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4">
              Termos de <span className="text-gradient-gold">Uso</span>
            </h1>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto">
              Conheça as regras e condições para utilização de nossos serviços.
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
                Bem-vindo ao site da <strong className="text-foreground">Corretora Mariel López</strong>. Ao acessar e utilizar nosso site e serviços, você concorda com os termos e condições descritos neste documento. Por favor, leia atentamente antes de continuar.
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
                  <CheckCircle className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  1. Aceitação dos Termos
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Ao acessar ou utilizar este site, você declara que:
                </p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Leu e compreendeu estes Termos de Uso</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Concorda em cumprir todas as condições estabelecidas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Possui capacidade legal para celebrar contratos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Fornecerá informações verdadeiras e atualizadas</span>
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
                  <Building2 className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  2. Serviços Oferecidos
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  A Corretora Mariel López oferece os seguintes serviços:
                </p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Intermediação imobiliária:</strong> compra, venda e locação de imóveis</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Consultoria:</strong> orientação sobre o mercado imobiliário</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Avaliação:</strong> análise de valor de mercado de imóveis</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Perícia judicial:</strong> laudos técnicos para processos judiciais</span>
                  </li>
                </ul>
                <p className="text-sm">
                  As informações dos imóveis apresentados são fornecidas pelos proprietários e podem sofrer alterações sem aviso prévio.
                </p>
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
                  <Users className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  3. Responsabilidades do Usuário
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>O usuário compromete-se a:</p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Utilizar o site de forma ética e legal</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Não reproduzir, modificar ou distribuir conteúdo sem autorização</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Manter suas credenciais de acesso em sigilo (se aplicável)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Não utilizar o site para fins ilegais ou prejudiciais</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Respeitar os direitos de propriedade intelectual</span>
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
                  <AlertTriangle className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  4. Limitação de Responsabilidade
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  A Corretora Mariel López não se responsabiliza por:
                </p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Eventuais indisponibilidades temporárias do site</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Informações fornecidas por terceiros (proprietários de imóveis)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Decisões tomadas com base nas informações do site</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span>Problemas técnicos decorrentes de dispositivos do usuário</span>
                  </li>
                </ul>
                <p className="text-sm bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                  <strong className="text-yellow-600">Importante:</strong> Todas as negociações imobiliárias devem ser formalizadas por meio de contratos específicos, com verificação documental prévia.
                </p>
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
                  <Scale className="h-5 w-5 text-secondary" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground">
                  5. Disposições Gerais
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Alterações:</strong> Estes termos podem ser atualizados a qualquer momento, sendo a versão mais recente sempre disponibilizada nesta página.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Legislação:</strong> Este termo é regido pelas leis da República Federativa do Brasil.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-secondary mt-1">•</span>
                    <span><strong className="text-foreground">Foro:</strong> Fica eleito o foro da comarca de Campo Grande/MS para dirimir quaisquer controvérsias.</span>
                  </li>
                </ul>
                <div className="bg-primary/5 rounded-lg p-4 mt-6">
                  <p><strong className="text-foreground">Corretora Mariel López</strong></p>
                  <p>CRECI-MS 12345-J</p>
                  <p>E-mail: contato@mariellopez.com.br</p>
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
