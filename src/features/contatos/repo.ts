/**
 * Camada de dados de Contatos (SPEC §4).
 *
 * Os componentes só falam com hooks, e os hooks só falam com este arquivo.
 * Na Fase 3 entra um `repo.supabase.ts` com as MESMAS assinaturas e o switch
 * abaixo passa a apontar para ele — nenhum componente muda.
 */
export {
  createContact,
  deleteContact,
  getContactDetail,
  getContactsMeta,
  listContacts,
  updateContact,
} from './repo.mock'
