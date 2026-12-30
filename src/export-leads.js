#!/usr/bin/env node
'use strict';

require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { listConsultations, closeDatabase } = require('./db');

function csvCell(val) {
  const str = String(val ?? '');
  if (/[",\r\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const rows = listConsultations(1000);
const outFile = path.resolve(process.cwd(), 'data', 'zgloszenia-eksport.csv');

const header = [
  'ID',
  'Data (UTC)',
  'Imię i nazwisko',
  'Firma',
  'E-mail',
  'Telefon',
  'Miesięczny budżet na AI',
  'Wielkość zespołu',
  'Branża',
  'Wybrane obszary',
  'Co zabiera najwięcej czasu',
  'Status powiadomienia',
];

const lines = [
  header.map(csvCell).join(';'),
  ...rows.map((r) =>
    [
      r.id,
      r.createdAt,
      r.fullName,
      r.companyName,
      r.email,
      r.phone,
      r.monthlyBudget,
      r.teamSize,
      r.industry,
      r.areas.join(', '),
      r.biggestTimeSink,
      r.notificationStatus,
    ]
      .map(csvCell)
      .join(';')
  ),
];

// UTF-8 BOM ułatwia otwieranie polskich znaków w Excelu
fs.writeFileSync(outFile, '\uFEFF' + lines.join('\r\n') + '\r\n', 'utf8');
closeDatabase();

console.log(`Wyeksportowano ${rows.length} zgłoszeń do: ${outFile}`);
