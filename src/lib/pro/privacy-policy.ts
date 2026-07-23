import { getProBrand } from '@/lib/pro/brand'

/** Contato do controlador (LGPD) — atualize se mudar o e-mail oficial. */
export const HAIRSALES_PRIVACY_EMAIL = 'contato.vinicaetano93@gmail.com'

export interface PrivacySection {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
}

export function getHairSalesPrivacyPolicy(): {
  brandName: string
  lastUpdated: string
  controllerEmail: string
  sections: PrivacySection[]
} {
  const brand = getProBrand()
  return {
    brandName: brand.name,
    lastUpdated: '23 de julho de 2026',
    controllerEmail: HAIRSALES_PRIVACY_EMAIL,
    sections: [
      {
        id: 'quem-somos',
        title: '1. Quem somos',
        paragraphs: [
          `Esta Política de Privacidade descreve como o ${brand.name} (“nós”, “nosso” ou “plataforma”) trata dados pessoais no app do profissional de beleza, acessível em /pro.`,
          `${brand.name} é um produto B2C independente do painel da equipe da unidade. Esta política cobre apenas o ${brand.name}, não o acesso da equipe em /login.`,
          `Controlador responsável pelo tratamento: operador do ${brand.name}, contato ${HAIRSALES_PRIVACY_EMAIL}.`,
        ],
      },
      {
        id: 'escopo',
        title: '2. A quem se aplica',
        paragraphs: [
          'Aplica-se a profissionais que visitam a landing, assinam, criam conta, usam o app (Hoje, Clientes, Ações, Assistente, Conectar) e canais vinculados (Telegram e, no plano Pro, WhatsApp Cloud).',
          'Também se aplica a dados de clientes da sua carteira que o app sincroniza ou registra para prestar o serviço a você (agenda, contato, histórico de atendimento sugerido).',
        ],
      },
      {
        id: 'dados',
        title: '3. Quais dados coletamos',
        paragraphs: ['Podemos tratar as categorias abaixo, conforme o uso do produto:'],
        bullets: [
          'Cadastro e conta: nome de exibição, e-mail, senha (armazenada como hash), plano e status de assinatura.',
          'Pagamento: dados de cobrança processados pelo Stripe (não armazenamos número completo de cartão). Podemos guardar identificadores de cliente/assinatura Stripe.',
          'Agenda: tokens de API e identificadores necessários para conectar Avec ou Trinks (tokens criptografados), nome do profissional na agenda, unidades e sincronização de horários, serviços e clientes do seu perfil.',
          'Carteira e operação: clientes, telefones, status, ações sugeridas, metas e métricas diárias do seu uso.',
          'Assistente e cotas: perguntas, respostas, uso de unidades de IA e histórico de mensagens do assistente.',
          'Telegram (Standard/Pro): código de vínculo, chat_id e mensagens necessárias para briefing e alertas.',
          'WhatsApp Cloud (plano Pro): números/IDs da Meta, tokens, mensagens enviadas/recebidas no contexto do seu número conectado e créditos/packs de marketing.',
          'Técnicos: logs de erro (ex.: Sentry), cookies de sessão httpOnly, IP e metadados de requisição em infraestrutura (ex.: Vercel).',
        ],
      },
      {
        id: 'finalidades',
        title: '4. Para que usamos os dados',
        paragraphs: ['Tratamos dados para:'],
        bullets: [
          'Criar e autenticar sua conta; manter a sessão segura.',
          'Prestar o serviço: agenda, KPIs, clientes, ações, assistente e canais.',
          'Processar assinaturas, upgrades, cancelamentos e packs via Stripe.',
          'Operar lembretes, briefings e respostas assistidas nos canais que você conectar.',
          'Melhorar estabilidade, segurança e suporte (diagnóstico de falhas).',
          'Cumprir obrigações legais e responder a solicitações de direitos do titular.',
        ],
      },
      {
        id: 'bases',
        title: '5. Bases legais (LGPD)',
        paragraphs: [
          'Conforme a Lei nº 13.709/2018 (LGPD), as bases podem incluir: execução de contrato (prestação do app e da assinatura); legítimo interesse (segurança, prevenção a fraude, melhoria operacional, sempre com avaliação de impacto quando cabível); consentimento quando exigido (por exemplo, funcionalidades opcionais de canal); e cumprimento de obrigação legal ou regulatória.',
        ],
      },
      {
        id: 'compartilhamento',
        title: '6. Com quem compartilhamos',
        paragraphs: [
          'Não vendemos seus dados. Compartilhamos com operadores necessários à prestação do serviço, sob contrato e finalidade limitada:',
        ],
        bullets: [
          'Stripe — pagamento e portal de cobrança.',
          'Provedores de agenda (Avec, Trinks) — quando você conecta sua conta.',
          'Telegram / Meta (WhatsApp Cloud) — quando você vincula esses canais.',
          'Provedor de IA (ex.: Anthropic) — para gerar respostas do assistente a partir do contexto do seu uso.',
          'Infraestrutura (ex.: Vercel, banco Neon) — hospedagem e persistência.',
          'Ferramentas de observabilidade (ex.: Sentry) — erros técnicos.',
        ],
      },
      {
        id: 'internacional',
        title: '7. Transferência internacional',
        paragraphs: [
          'Alguns operadores podem processar dados fora do Brasil (por exemplo, Stripe, Meta, provedores de nuvem ou IA). Nesses casos, buscamos mecanismos adequados de transferência e proteção compatíveis com a LGPD.',
        ],
      },
      {
        id: 'retencao',
        title: '8. Retenção e exclusão',
        paragraphs: [
          'Mantemos dados enquanto sua conta estiver ativa e pelo tempo necessário às finalidades desta política, à cobrança e a obrigações legais.',
          'Você pode solicitar exclusão ou anonimização da conta pelos canais de privacidade. Podemos reter registros mínimos exigidos por lei ou para disputa de pagamento, pelo prazo cabível.',
          'Códigos de vínculo Telegram expiram em minutos; sessões respeitam validade do cookie e versionamento de sessão quando aplicável.',
        ],
      },
      {
        id: 'seguranca',
        title: '9. Segurança',
        paragraphs: [
          'Adotamos medidas técnicas e organizacionais razoáveis: senha com hash, tokens de agenda criptografados, cookies de sessão httpOnly, controle de cotas e segregação do app do profissional em relação ao painel da equipe.',
          'Nenhum sistema é 100% seguro. Se souber de incidente envolvendo sua conta, avise-nos imediatamente pelo e-mail de privacidade.',
        ],
      },
      {
        id: 'direitos',
        title: '10. Seus direitos',
        paragraphs: [
          'Nos termos da LGPD, você pode solicitar: confirmação de tratamento, acesso, correção, anonimização, bloqueio ou eliminação de dados desnecessários, portabilidade quando aplicável, informação sobre compartilhamentos, revogação de consentimento e revisão de decisões automatizadas relevantes.',
          `Para exercer direitos: envie e-mail para ${HAIRSALES_PRIVACY_EMAIL} com o assunto “LGPD · HairSales” e o e-mail da conta. Responderemos no prazo legal.`,
        ],
      },
      {
        id: 'cookies',
        title: '11. Cookies e sessão',
        paragraphs: [
          'Usamos cookie de sessão autenticada do profissional (httpOnly) para manter o login. Não usamos essa sessão para publicidade de terceiros na landing.',
          'Provedores de infraestrutura e pagamento podem definir cookies próprios em seus domínios (ex.: Stripe Checkout).',
        ],
      },
      {
        id: 'criancas',
        title: '12. Menores',
        paragraphs: [
          'O produto é destinado a profissionais maiores de 18 anos. Não coletamos intencionalmente dados de crianças. Se identificar cadastro indevido, contate-nos para remoção.',
        ],
      },
      {
        id: 'alteracoes',
        title: '13. Alterações',
        paragraphs: [
          'Podemos atualizar esta política para refletir mudanças no produto ou na lei. A data de “última atualização” no topo da página indica a versão vigente. Mudanças relevantes poderão ser comunicadas no app ou por e-mail cadastrado.',
        ],
      },
      {
        id: 'contato',
        title: '14. Contato',
        paragraphs: [
          `Dúvidas sobre privacidade ou pedidos LGPD: ${HAIRSALES_PRIVACY_EMAIL}.`,
          'Dúvidas de produto ou cobrança: use o e-mail da sua conta e o Stripe Customer Portal em Conectar.',
        ],
      },
    ],
  }
}
