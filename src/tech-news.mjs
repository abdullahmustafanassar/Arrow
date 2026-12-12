import fs from 'node:fs';

const dataPath = new URL('./tech-news.json', import.meta.url);
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const idSet = new Set();
const https = s => typeof s === 'string' && /^https:\/\//.test(s);
const validDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));

for (const article of data) {
  const {id,date,en,ar,sources,photo} = article;
  if (!/^[a-z0-9][a-z0-9-]+$/.test(id) || idSet.has(id) || !validDate(date)) throw new Error('Invalid news identity: '+id);
  idSet.add(id);
  for (const text of [en,ar]) {
    if (!text.title || !text.category || !text.summary || !text.imageAlt || !Array.isArray(text.sections) ||
        text.sections.length < 3 || text.sections.some(section => section.length !== 2 || section.some(s => typeof s !== 'string' || !s.trim()))) throw new Error('Incomplete translation: '+id);
  }
  if (!sources?.length || sources.some(s => !s.title || !https(s.url)) || !photo?.author || !https(photo.source) || !photo.license || !https(photo.licenseUrl)) throw new Error('Incomplete sources or photo credits: '+id);
}

export const news = [...data].sort((a,b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
export const newsRows = news.map(({id,en}) => [id,en.title,en.category,en.summary,en.sections]);
export const newsById = new Map(news.map(row => [row.id,row]));
export const dateLabel = (d,locale='en-GB') => new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
export const newsTranslations = Object.create(null);
for (const {en,ar,date} of news) {
  for (const k of ['title','category','summary','imageAlt']) newsTranslations[en[k]] = ar[k];
  newsTranslations[en.title+' | Arrow Solutions Journal'] = ar.title+' | مدونة آرو سوليوشنز';
  newsTranslations[dateLabel(date)] = dateLabel(date,'ar-EG');
  en.sections.forEach((pair,i)=>pair.forEach((s,j)=>{newsTranslations[s]=ar.sections[i][j];}));
}
