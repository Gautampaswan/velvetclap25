/**
 * Parse CSV (comma-separated, quoted fields) and map rows → admin product bodies.
 */

const CSV_TEMPLATE = `title,subtitle,price,original_price,category,audience,fit,sizes,stock_left,details,photo1_url,photo1_label,photo2_url,photo2_label,photo3_url,photo3_label,photo4_url,photo4_label,id
OVERSIZED BLACK TEE,Heavyweight cotton street tee,699,1299,tees,unisex,Oversized,"S, M, L, XL",10,"240 GSM. Boxy fit.",https://i.ibb.co/example/front.jpg,Front,https://i.ibb.co/example/back.jpg,Back view,,,,,,
`;

function stripBom(text) {
  return String(text || '').replace(/^\uFEFF/, '');
}

function parseCsv(text) {
  const src = stripBom(text);
  const rows = [];
  let row = [];
  let field = '';
  let i = 0;
  let inQuotes = false;

  while (i < src.length) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === ',') {
      row.push(field);
      field = '';
      i += 1;
      continue;
    }
    if (ch === '\r') {
      i += 1;
      continue;
    }
    if (ch === '\n') {
      row.push(field);
      field = '';
      if (row.some((c) => String(c).trim() !== '')) rows.push(row);
      row = [];
      i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }
  row.push(field);
  if (row.some((c) => String(c).trim() !== '')) rows.push(row);
  return rows;
}

function normalizeHeader(cell) {
  return String(cell || '')
    .trim()
    .toLowerCase()
    .replace(/[^\w]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const HEADER_MAP = {
  title: 'title',
  subtitle: 'subtitle',
  price: 'price',
  original_price: 'originalPrice',
  originalprice: 'originalPrice',
  mrp: 'originalPrice',
  category: 'category',
  audience: 'audience',
  fit: 'fit',
  sizes: 'sizes',
  size: 'sizes',
  stock_left: 'stockLeft',
  stockleft: 'stockLeft',
  stock: 'stockLeft',
  details: 'details',
  description: 'details',
  photo1_url: 'photo1_url',
  image: 'photo1_url',
  image_url: 'photo1_url',
  photo1_label: 'photo1_label',
  color_name: 'photo1_label',
  photo2_url: 'photo2_url',
  photo2_label: 'photo2_label',
  photo3_url: 'photo3_url',
  photo3_label: 'photo3_label',
  photo4_url: 'photo4_url',
  photo4_label: 'photo4_label',
  id: 'id',
  sku: 'id',
};

function csvToRecords(text) {
  const table = parseCsv(text);
  if (!table.length) return { records: [], errors: ['CSV file is empty.'] };
  const headers = table[0].map(normalizeHeader);
  const mapped = headers.map((h) => (h ? HEADER_MAP[h] : null)).filter(Boolean);
  const unknownHeaders = headers.filter((h) => h && !HEADER_MAP[h]);
  if (!mapped.includes('title') || !mapped.includes('price')) {
    return {
      records: [],
      errors: [
        'Header row must include title and price. Use Download CSV template for correct column names.',
      ],
      unknownHeaders,
    };
  }
  if (!mapped.includes('photo1_url')) {
    return {
      records: [],
      errors: ['Header must include photo1_url (or image / image_url) for the main product photo.'],
      unknownHeaders,
    };
  }
  const records = [];
  for (let r = 1; r < table.length; r += 1) {
    const cells = table[r];
    if (cells.every((c) => String(c).trim() === '')) continue;
    const obj = {};
    headers.forEach((h, idx) => {
      const key = HEADER_MAP[h];
      if (!key) return;
      const val = cells[idx] != null ? String(cells[idx]).trim() : '';
      if (val) obj[key] = val;
    });
    if (Object.keys(obj).length) records.push({ rowNumber: r + 1, fields: obj });
  }
  return { records, unknownHeaders };
}

function recordToAdminBody(fields) {
  const price = Number(fields.price);
  const originalPrice = fields.originalPrice ? Number(fields.originalPrice) : undefined;
  const gallery = [
    { url: fields.photo1_url, label: fields.photo1_label || 'Front', required: true },
    { url: fields.photo2_url, label: fields.photo2_label || 'Back view' },
    { url: fields.photo3_url, label: fields.photo3_label || 'Detail' },
    { url: fields.photo4_url, label: fields.photo4_label || 'Lifestyle' },
  ];
  const colors = [];
  for (const slot of gallery) {
    if (!slot.url) {
      if (slot.required) break;
      continue;
    }
    colors.push({ name: slot.label, hex: '#262626', image: slot.url });
  }
  const sizes = String(fields.sizes || 'S, M, L, XL')
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const body = {
    title: fields.title,
    subtitle: fields.subtitle || '',
    category: fields.category || 'new-arrivals',
    audience: fields.audience || 'unisex',
    fit: fields.fit || 'Oversized',
    price,
    originalPrice: Number.isFinite(originalPrice) ? originalPrice : undefined,
    sizes,
    stockLeft: fields.stockLeft !== undefined ? Number(fields.stockLeft) : 10,
    colors,
    details: fields.details || '',
    tag: 'NEW DROP',
    tagType: 'lime',
    rating: 4.8,
    reviewsCount: 0,
  };
  if (fields.id) body.id = String(fields.id).trim();
  return body;
}

function getCsvTemplate() {
  return CSV_TEMPLATE;
}

module.exports = {
  parseCsv,
  csvToRecords,
  recordToAdminBody,
  getCsvTemplate,
};