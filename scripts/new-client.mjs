import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const ROOT = process.cwd();
const CLIENTS_DIR = path.join(ROOT, "clients");

function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  const rl = readline.createInterface({ input, output });

  try {
    console.log("\n=== Gerador de Novo Cliente (Zap Catálogo) ===\n");

    const name = (await rl.question("Nome da loja: ")).trim();
    if (!name) {
      console.error("Nome da loja é obrigatório.");
      process.exit(1);
    }

    const defaultSlug = slugify(name);
    const slugInput = (await rl.question(`Pasta/slug [${defaultSlug}]: `)).trim();
    const slug = slugify(slugInput || defaultSlug);

    const tagline = (await rl.question("Slogan curto [Pedidos direto no WhatsApp]: ")).trim() || "Pedidos direto no WhatsApp";
    const whatsappRaw = (await rl.question("WhatsApp com DDD (ex: 5511999999999): ")).trim();
    const whatsapp = whatsappRaw.replace(/\D/g, "") || "5511999999999";

    const primaryColor = (await rl.question("Cor principal hex [#e63946]: ")).trim() || "#e63946";
    const deliveryFeeRaw = (await rl.question("Taxa de entrega em R$ [5.00]: ")).trim();
    const deliveryFee = Number.parseFloat(deliveryFeeRaw.replace(",", ".")) || 5.0;

    const sheetCsvUrl = (await rl.question("URL CSV do Google Sheets (opcional, Enter para pular): ")).trim();

    const baseConfigPath = path.join(ROOT, "config.json");
    const baseConfig = JSON.parse(fs.readFileSync(baseConfigPath, "utf8"));

    baseConfig.store = {
      ...baseConfig.store,
      name,
      tagline,
      whatsapp,
      primaryColor,
      deliveryFee,
      sheetCsvUrl,
    };

    const targetDir = path.join(CLIENTS_DIR, slug);
    fs.mkdirSync(targetDir, { recursive: true });

    for (const file of ["index.html", "styles.css", "app.js"]) {
      fs.copyFileSync(path.join(ROOT, file), path.join(targetDir, file));
    }

    fs.writeFileSync(
      path.join(targetDir, "config.json"),
      JSON.stringify(baseConfig, null, 2) + "\n",
      "utf8"
    );

    console.log(`\nCliente criado com sucesso em: clients/${slug}`);
    console.log(`Para testar: npx serve clients/${slug}\n`);
  } finally {
    rl.close();
  }
}

main();
