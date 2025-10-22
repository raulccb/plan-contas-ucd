import {Account} from '../types/Account';

export const initialAccounts: Account[] = [
  {
    codigo: '1',
    nome: 'Receitas',
    tipo: 'Receita',
    aceita_lancamentos: false,
    subcontas: [
      {
        codigo: '1.1',
        nome: 'Taxa condominial',
        tipo: 'Receita',
        aceita_lancamentos: true,
      },
      {
        codigo: '1.2',
        nome: 'Reserva de dependência',
        tipo: 'Receita',
        aceita_lancamentos: true,
      },
      {
        codigo: '1.3',
        nome: 'Multas',
        tipo: 'Receita',
        aceita_lancamentos: true,
      },
      {
        codigo: '1.4',
        nome: 'Juros',
        tipo: 'Receita',
        aceita_lancamentos: true,
      },
    ],
  },
  {
    codigo: '2',
    nome: 'Despesas',
    tipo: 'Despesa',
    aceita_lancamentos: false,
    subcontas: [
      {
        codigo: '2.1',
        nome: 'Com pessoal',
        tipo: 'Despesa',
        aceita_lancamentos: false,
        subcontas: [
          {
            codigo: '2.1.1',
            nome: 'Salário',
            tipo: 'Despesa',
            aceita_lancamentos: true,
          },
          {
            codigo: '2.1.2',
            nome: 'Adiantamento salarial',
            tipo: 'Despesa',
            aceita_lancamentos: true,
          },
          {
            codigo: '2.1.3',
            nome: 'INSS',
            tipo: 'Despesa',
            aceita_lancamentos: true,
          },
        ],
      },
      {
        codigo: '2.2',
        nome: 'Mensais',
        tipo: 'Despesa',
        aceita_lancamentos: false,
        subcontas: [
          {
            codigo: '2.2.1',
            nome: 'Energia elétrica',
            tipo: 'Despesa',
            aceita_lancamentos: true,
          },
          {
            codigo: '2.2.2',
            nome: 'Água e esgoto',
            tipo: 'Despesa',
            aceita_lancamentos: true,
          },
        ],
      },
    ],
  },
];
