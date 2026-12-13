import { tutorialIdsForUrl } from './tutorial-steps';

describe('tutorialIdsForUrl', () => {
  it('deve encadear visão geral, criação de grupo e criação de usuário', () => {
    expect(tutorialIdsForUrl('/configuracoes/usuarios')).toEqual([
      'users',
      'group-create',
      'user-create',
    ]);
  });

  it('deve encadear visão geral e criação de categoria', () => {
    expect(tutorialIdsForUrl('/configuracoes/categorias')).toEqual([
      'categories',
      'category-create',
    ]);
  });

  it('deve identificar o tutorial do item de estoque antes do estoque', () => {
    expect(tutorialIdsForUrl('/estoque/123')).toEqual(['stock-item']);
    expect(tutorialIdsForUrl('/estoque')).toEqual(['stock']);
  });

  it('não deve retornar tutorial para rotas sem guia', () => {
    expect(tutorialIdsForUrl('/configuracoes/empresa')).toEqual([]);
  });
});
