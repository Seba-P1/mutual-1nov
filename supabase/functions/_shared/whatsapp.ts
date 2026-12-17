export interface MensajeWhatsapp {
  telefono: string;
  texto: string;
  tipo: string;
}

export interface ProveedorWhatsapp {
  enviar(mensaje: MensajeWhatsapp): Promise<{ ok: boolean; error?: string }>;
}

class ProveedorConsola implements ProveedorWhatsapp {
  async enviar(mensaje: MensajeWhatsapp): Promise<{ ok: boolean; error?: string }> {
    // Strictly zero PII (never log phone, DNI, codes, or message body)
    console.info(`[whatsapp:consola] despacho simulado tipo=${mensaje.tipo}`);
    return { ok: true };
  }
}

class ProveedorReal implements ProveedorWhatsapp {
  private readonly apiUrl: string;
  private readonly token: string;
  private readonly phoneId: string;

  constructor() {
    this.apiUrl = Deno.env.get('WHATSAPP_API_URL') ?? 'https://graph.facebook.com/v21.0';
    this.token = Deno.env.get('WHATSAPP_TOKEN') ?? '';
    this.phoneId = Deno.env.get('WHATSAPP_PHONE_ID') ?? '';
  }

  async enviar(mensaje: MensajeWhatsapp): Promise<{ ok: boolean; error?: string }> {
    if (!this.token || !this.phoneId) {
      return { ok: false, error: 'Proveedor WhatsApp real sin credenciales configuradas.' };
    }

    const to = mensaje.telefono.replace(/\D/g, '');
    const telefonoAr = to.startsWith('54') ? to : `549${to}`;

    try {
      const res = await fetch(`${this.apiUrl}/${this.phoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: telefonoAr,
          type: 'text',
          text: { body: mensaje.texto },
        }),
      });

      if (!res.ok) {
        return { ok: false, error: `HTTP ${res.status}` };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Error de red' };
    }
  }
}

export function crearProveedorWhatsapp(): ProveedorWhatsapp {
  const modo = (Deno.env.get('WHATSAPP_PROVIDER') ?? 'consola').toLowerCase();
  return modo === 'real' ? new ProveedorReal() : new ProveedorConsola();
}
