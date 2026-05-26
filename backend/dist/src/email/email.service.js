"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = EmailService_1 = class EmailService {
    logger = new common_1.Logger(EmailService_1.name);
    transporter;
    mode = "json";
    onModuleInit() {
        if (process.env.SMTP_HOST) {
            this.transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT) || 587,
                secure: process.env.SMTP_SECURE === "true",
                auth: process.env.SMTP_USER && process.env.SMTP_PASS
                    ? {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS,
                    }
                    : undefined,
            });
            this.mode = "smtp";
            this.logger.log(`Email transport: SMTP ${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 587}`);
        }
        else {
            this.transporter = nodemailer.createTransport({ jsonTransport: true });
            this.mode = "json";
            this.logger.warn("Email transport: jsonTransport (dev). Set SMTP_HOST/SMTP_USER/SMTP_PASS to send real emails.");
        }
    }
    async sendAbandonedCart(to, customerName, items, storeUrl) {
        const subject = "Te olvidaste algo en tu carrito 🛒";
        const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
        const greeting = customerName?.trim()
            ? `Hola ${customerName.split(" ")[0]},`
            : "Hola,";
        const itemsHtml = items
            .map((it) => `
          <tr>
            <td style="padding:12px;border-bottom:1px solid #eee;vertical-align:middle">
              ${it.imageUrl
            ? `<img src="${escapeHtml(it.imageUrl)}" alt="" width="48" height="48" style="border-radius:8px;object-fit:cover;display:block" />`
            : ""}
            </td>
            <td style="padding:12px;border-bottom:1px solid #eee;vertical-align:middle">
              <div style="font-weight:600">${escapeHtml(it.name)}</div>
              <div style="color:#777;font-size:12px;margin-top:2px">${it.quantity} x ${money(it.price)}</div>
            </td>
            <td style="padding:12px;border-bottom:1px solid #eee;text-align:right;vertical-align:middle;font-weight:600">
              ${money(it.price * it.quantity)}
            </td>
          </tr>`)
            .join("");
        const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width" /><title>${subject}</title></head>
<body style="background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1a1a1a;margin:0;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden">
    <div style="padding:28px 24px;background:linear-gradient(135deg,#6366f1,#ec4899);color:#fff">
      <div style="font-size:13px;letter-spacing:.05em;text-transform:uppercase;opacity:.85">TechStore</div>
      <div style="font-size:24px;font-weight:600;margin-top:6px">${greeting}<br>te olvidaste algo</div>
    </div>
    <div style="padding:24px">
      <p style="margin:0 0 16px;color:#555">Tu carrito sigue esperándote. Si querés terminar tu compra:</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0">${itemsHtml}</table>
      <div style="display:flex;justify-content:space-between;padding:12px 0;font-weight:600">
        <span>Total</span><span>${money(total)}</span>
      </div>
      <a href="${escapeHtml(storeUrl)}/cart" style="display:inline-block;background:#1a1a1a;color:#fff;padding:14px 24px;border-radius:999px;text-decoration:none;font-weight:500;margin-top:16px">
        Volver al carrito
      </a>
      <p style="margin-top:24px;color:#999;font-size:12px">Si ya completaste la compra, ignorá este mensaje.</p>
    </div>
  </div>
</body></html>`;
        try {
            const info = await this.transporter.sendMail({
                from: process.env.MAIL_FROM ||
                    "TechStore <no-reply@techstore.local>",
                to,
                subject,
                html,
            });
            if (this.mode === "json") {
                this.logger.log(`[DEV email] to=${to} subject="${subject}" items=${items.length} total=${money(total)}`);
            }
            else {
                this.logger.log(`Sent abandoned-cart email to ${to} (id=${info.messageId})`);
            }
            return { ok: true, mode: this.mode };
        }
        catch (err) {
            this.logger.error(`Failed to send abandoned-cart email to ${to}: ${err?.message || err}`);
            return { ok: false, mode: this.mode };
        }
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)()
], EmailService);
function money(n) {
    return n.toLocaleString("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
    });
}
function escapeHtml(s) {
    return s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
//# sourceMappingURL=email.service.js.map