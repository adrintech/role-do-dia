// Código do nó "Filtrar e sortear" do workflow workflows/role-do-dia.json.
// Cópia para leitura: o n8n executa a versão que está dentro do JSON.

// Regras antes da IA: clima decide o que entra, e só ~15 candidatos seguem para o Gemini.
const clima = $('Clima de hoje').first().json.daily;
const chuva = clima.precipitation_probability_max[0];
const tempMax = clima.temperature_2m_max[0];
const chuvoso = chuva >= 60;

const elementos = $input.first().json.elements || [];

function categoria(tags) {
  if (tags.amenity === 'cafe') return 'café';
  if (tags.amenity === 'cinema') return 'cinema';
  if (tags.amenity === 'arts_centre') return 'centro cultural';
  if (tags.tourism === 'museum') return 'museu';
  if (tags.tourism === 'gallery') return 'galeria';
  if (tags.leisure === 'park') return 'parque';
  return null;
}

const lugares = elementos
  .map((el) => {
    const tags = el.tags || {};
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    return {
      id: `${el.type}/${el.id}`,
      nome: tags.name,
      categoria: categoria(tags),
      ao_ar_livre: tags.leisure === 'park',
      horario: tags.opening_hours || null,
      cadeira_de_rodas: tags.wheelchair || null,
      lat,
      lon,
    };
  })
  .filter((l) => l.nome && l.categoria && l.lat && l.lon)
  .filter((l) => !(chuvoso && l.ao_ar_livre));

// Sorteia até 3 lugares de cada categoria para variar o roteiro a cada dia.
function sortear(lista, n) {
  return [...lista].sort(() => Math.random() - 0.5).slice(0, n);
}
const porCategoria = {};
for (const l of lugares) (porCategoria[l.categoria] ??= []).push(l);
const candidatos = Object.values(porCategoria).flatMap((lista) => sortear(lista, 3));

const listaTexto = candidatos
  .map((c) => `- id=${c.id} | ${c.nome} | ${c.categoria} | horário: ${c.horario ?? 'desconhecido'}`)
  .join('\n');

const prompt = `Você monta passeios em Porto Alegre. Hoje: máxima de ${tempMax}°C, ${chuva}% de chance de chuva.
Escolha EXATAMENTE 3 lugares da lista abaixo para um passeio de uma tarde, variando as categorias.
Use apenas ids da lista; não invente lugares. Para cada um, escreva um motivo curto (uma frase) em português.
Responda só com JSON no formato {"titulo": "...", "paradas": [{"id": "...", "motivo": "..."}]}.

Lugares:
${listaTexto}`;

return [{ json: { chuva, tempMax, chuvoso, totalLugares: lugares.length, candidatos, prompt } }];
