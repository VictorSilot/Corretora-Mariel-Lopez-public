import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCurrentCompany } from '@/hooks/useCurrentCompany';
import { Alert, Badge, Button, Card, CardBody, Field, Input, Modal, Select, Table, TableCell, TableRow } from '@/components/ui';
import { useArchiveTemplate, useImportCreciTemplates, useTemplates } from '../hooks';
import type { TemplateCategory, TemplateStatus } from '../types';
import { TEMPLATE_CATEGORY_LABELS, TEMPLATE_LANGUAGE_LABELS, TEMPLATE_STATUS_LABELS } from '../types';
import type { TemplateFilters } from '../services/templates';
import { CRECI_CATALOGO } from '../creciCatalog';
import logoMariel from '@/assets/logo-mariel-icone.png';

const STATUS_BADGE_VARIANT: Record<TemplateStatus, 'success' | 'default'> = {
  active: 'success',
  archived: 'default',
};

export function TemplatesListPage() {
  const { company, companyId, isLoading: companyLoading } = useCurrentCompany();
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState<TemplateFilters>({});
  const [toArchive, setToArchive] = useState<string | null>(null);

  const { data: templates, isLoading, isError, error } = useTemplates(companyId, filters);
  const archiveMutation = useArchiveTemplate(companyId ?? '');
  const importCreciMutation = useImportCreciTemplates(companyId ?? '');
  const [importResult, setImportResult] = useState<string | null>(null);

  if (companyLoading) return <p className="text-sm text-slate-500">Carregando…</p>;
  if (!company || !companyId) {
    return <Alert variant="warning">Você ainda não tem empresa. Crie uma empresa para gerenciar seus modelos de contrato.</Alert>;
  }

  const applySearch = (event: React.FormEvent) => {
    event.preventDefault();
    setFilters((prev) => ({ ...prev, search: searchInput }));
  };

  const setFilter = <K extends keyof TemplateFilters>(key: K, value: TemplateFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const archiveTarget = templates?.find((template) => template.id === toArchive);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border-2 border-amber-400/80 bg-[#141f38] shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div className="flex items-center gap-4">
          <img src={logoMariel} alt="Mariel López" className="h-16 w-16 rounded-full object-cover ring-2 ring-amber-400" />
          <div>
          <p className="text-xs font-bold uppercase tracking-[.25em] text-amber-400">Mariel López · CRECI-MS</p>
          <h1 className="text-2xl font-bold text-white">Modelos de contrato</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            42 modelos oficiais CRECI-MS com apresentação premium. Escolha o modelo, o cliente,
            o proprietário e o imóvel do CRM: os dados entram automaticamente e o PDF sai pronto
            para assinatura eletrônica gov.br.
          </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            loading={importCreciMutation.isPending}
            onClick={() =>
              void importCreciMutation
                .mutateAsync()
                .then((r) =>
                  setImportResult(
                    `Modelos CRECI-MS: ${r.created} importados, ${r.skipped} já existiam.`,
                  ),
                )
                .catch(() => setImportResult('Não foi possível importar agora. Tente de novo.'))
            }
          >
            Importar modelos CRECI-MS (42)
          </Button>
          <Link to="/plantillas/nueva">
            <Button>Novo modelo</Button>
          </Link>
        </div>
        </div>
        <div className="h-1 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500" />
      </div>

      {importResult && <Alert variant="success">{importResult}</Alert>}
      <Alert variant="warning" title="Sem validade legal até que um assessor o revise">
        Os modelos apenas estruturam o documento e preenchem dados. A plataforma nunca redige
        nem inventa cláusulas legais: antes de usar um modelo com clientes, Victor ou seu assessor
        jurídico devem revisar e aprovar seu texto.
      </Alert>

      <section aria-label="Catálogo CRECI-MS" className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Catálogo oficial CRECI-MS ({CRECI_CATALOGO.length})</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {CRECI_CATALOGO.map((entry) => (
            <article key={entry.id} className="flex flex-col rounded-xl border border-amber-300 bg-white p-4 shadow-sm ring-1 ring-[#141f38]/10">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-600">{TEMPLATE_CATEGORY_LABELS[entry.categoria]}</p>
              <h3 className="mt-1 font-bold text-[#141f38]">{entry.titulo}</h3>
              <p className="mt-1 flex-1 text-sm text-slate-600">{entry.finalidade}</p>
              <p className="mt-2 text-xs text-slate-500">Partes: {entry.partes.join(' · ')}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to={`/contratos/nuevo?modelo=${entry.id}`}><Button size="sm">Gerar com CRM</Button></Link>
                <a href={entry.fonteArquivoUrl} target="_blank" rel="noreferrer"><Button size="sm" variant="secondary">PDF oficial CRECI-MS</Button></a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Card>
        <CardBody className="space-y-4">
          <form onSubmit={applySearch} className="flex flex-wrap gap-2">
            <div className="min-w-52 flex-1">
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Buscar por nome ou conteúdo…"
                aria-label="Buscar modelos"
              />
            </div>
            <Button type="submit" variant="secondary">
              Buscar
            </Button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Estado">
              <Select
                value={filters.status ?? ''}
                onChange={(event) => setFilter('status', (event.target.value || '') as TemplateStatus | '')}
              >
                <option value="">Todos</option>
                {(Object.keys(TEMPLATE_STATUS_LABELS) as TemplateStatus[]).map((status) => (
                  <option key={status} value={status}>
                    {TEMPLATE_STATUS_LABELS[status]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Categoria">
              <Select
                value={filters.category ?? ''}
                onChange={(event) => setFilter('category', (event.target.value || '') as TemplateCategory | '')}
              >
                <option value="">Todos</option>
                {(Object.keys(TEMPLATE_CATEGORY_LABELS) as TemplateCategory[]).map((category) => (
                  <option key={category} value={category}>
                    {TEMPLATE_CATEGORY_LABELS[category]}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {isError && <Alert variant="error">{error instanceof Error ? error.message : 'Não foi possível carregar os modelos.'}</Alert>}
          {isLoading ? (
            <p className="text-sm text-slate-500">Carregando modelos…</p>
          ) : (
            <Table
              headers={['Nome', 'Categoria', 'Idioma', 'Versão', 'Estado', 'Ações']}
              emptyMessage={templates?.length ? undefined : 'Ainda não há modelos. Crie o primeiro com o botão acima.'}
            >
              {(templates ?? []).map((template) => (
                <TableRow key={template.id}>
                  <TableCell>
                    <span className="font-medium text-slate-900">{template.name}</span>
                  </TableCell>
                  <TableCell>{TEMPLATE_CATEGORY_LABELS[template.category]}</TableCell>
                  <TableCell>{TEMPLATE_LANGUAGE_LABELS[template.language]}</TableCell>
                  <TableCell>v{template.version}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE_VARIANT[template.status]}>
                      {TEMPLATE_STATUS_LABELS[template.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Link to={`/plantillas/${template.id}/editar`}>
                        <Button variant="secondary" size="sm">
                          Editar
                        </Button>
                      </Link>
                      {template.status === 'active' && (
                        <Button variant="ghost" size="sm" onClick={() => setToArchive(template.id)}>
                          Arquivar
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </Table>
          )}
        </CardBody>
      </Card>

      <Modal
        open={toArchive !== null}
        title="Arquivar modelo"
        onClose={() => setToArchive(null)}
      >
        <p className="text-sm text-slate-700">
          Arquivar «{archiveTarget?.name}»? O modelo deixará de ser oferecido para contratos
          novos. Os contratos já gerados com ele não mudam.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setToArchive(null)}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            loading={archiveMutation.isPending}
            onClick={() => {
              if (!toArchive) return;
              archiveMutation.mutate(toArchive, { onSuccess: () => setToArchive(null) });
            }}
          >
            Arquivar modelo
          </Button>
        </div>
      </Modal>
    </div>
  );
}
