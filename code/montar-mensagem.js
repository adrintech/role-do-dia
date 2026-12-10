// Código do nó "Montar mensagem" do workflow workflows/role-do-dia.json.
// Cópia para leitura: o n8n executa a versão que está dentro do JSON.

// Confere a resposta da IA contra a lista de candidatos e monta o e-mail.
// Se a IA falhar ou responder fora do formato, entra o plano B por regras.
const dados = $('Filtrar e sortear').first().json;
const porId = Object.fromEntries(dados.candidatos.map((c) => [c.id, c]));

let titulo = 'Seu rolê de hoje';
let paradas = [];
let origem = 'IA (Gemini)';

try {
  const texto = $input.first().json.candidates[0].content.parts[0].text;
  const resposta = JSON.parse(texto);
  titulo = resposta.titulo || titulo;
  paradas = (resposta.paradas || [])
    .filter((p) => porId[p.id]) // descarta qualquer lugar que a IA tenha inventado
    .map((p) => ({ ...porId[p.id], motivo: p.motivo }));
} catch (erro) {
  paradas = [];
}

if (paradas.length < 3) {
  origem = 'plano B por regras (a IA não respondeu como esperado)';
  const usadas = new Set();
  paradas = dados.candidatos
    .filter((c) => (usadas.has(c.categoria) ? false : usadas.add(c.categoria)))
    .slice(0, 3)
    .map((c) => ({ ...c, motivo: `Uma opção de ${c.categoria} para variar o passeio.` }));
}

// O Telegram interpreta a mensagem como HTML: &, < e > em nomes ou no texto da IA quebrariam o envio.
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const linhas = paradas.map((p, i) => {
  const mapa = `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`;
  return `<b>${i + 1}. ${esc(p.nome)}</b> · ${esc(p.categoria)}
<i>${esc(p.motivo)}</i>
🕒 ${esc(p.horario ?? 'confira antes de ir')}
📍 <a href="${esc(mapa)}">ver no mapa</a>`;
});

const avisoChuva = dados.chuvoso
  ? '☔ Previsão de chuva: o roteiro tem só lugares cobertos.'
  : '☀️ Sem previsão forte de chuva: parques entraram na seleção.';

const texto = `<b>${esc(titulo)}</b>

🌡️ Máxima de ${dados.tempMax}°C · ${dados.chuva}% de chance de chuva
${avisoChuva}

${linhas.join('\n\n')}

<i>Escolhido entre ${dados.totalLugares} lugares do OpenStreetMap. Seleção: ${esc(origem)}.</i>

O que achou do rolê de hoje?`;

return [{ json: { assunto: `Rolê do dia: ${titulo}`, texto } }];
