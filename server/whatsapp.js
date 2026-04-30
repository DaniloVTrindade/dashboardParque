const provider = process.env.WHATSAPP_PROVIDER || 'mock';

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

export async function sendWhatsAppMessage({ to, childName, endTime }) {
  const phone = onlyDigits(to);
  const message = `Olá! O tempo de brincadeira de ${childName} acabou. Por favor, dirija-se ao atendimento.`;

  if (!phone) {
    console.warn('[WhatsApp] Telefone inválido, mensagem não enviada.');
    return { ok: false, provider, reason: 'invalid-phone' };
  }

  if (provider === 'mock') {
    console.log(`[WhatsApp MOCK] Para ${phone}: ${message}`);
    return { ok: true, provider, message, sentAt: new Date().toISOString(), endTime };
  }

  if (provider === 'meta') {
    const token = process.env.WHATSAPP_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const templateName = process.env.WHATSAPP_TEMPLATE_NAME || 'tempo_encerrado';

    if (!token || !phoneNumberId) {
      throw new Error('Configure WHATSAPP_TOKEN e WHATSAPP_PHONE_NUMBER_ID para usar a Meta Cloud API.');
    }

    const response = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone,
        type: 'template',
        template: {
          name: templateName,
          language: { code: 'pt_BR' },
          components: [
            {
              type: 'body',
              parameters: [{ type: 'text', text: childName }],
            },
          ],
        },
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Erro ao enviar WhatsApp: ${response.status} ${body}`);
    }

    return { ok: true, provider, sentAt: new Date().toISOString() };
  }

  throw new Error(`Provedor de WhatsApp não suportado: ${provider}`);
}
