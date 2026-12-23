import jsPDF from "jspdf";

import { INVOICE_LOGO_BASE64, INVOICE_LOGO_RATIO } from "@/lib/invoice-logo";

import type { InvoiceRow } from "@/components/admin/faturas/invoices-table";

import { EMPRESA } from "@/lib/empresa";
import { INVOICE_STATUS_LABELS } from "@/lib/invoice-labels";

const IVA_RATE = 0; // sem cobrança de IVA no momento — ajusta se necessário

function formatAOA(value: number) {
  const parts = value.toFixed(2).split(".");
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${intPart},${parts[1]} AOA`;
}

function formatDateTime(date: Date) {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}:${min}`;
}

export function generateInvoicePdf(invoice: InvoiceRow) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const marginX = 20;
  const rightX = 190;

  // --- Logotipo ---
  const logoWidth = 28;
  const logoHeight = logoWidth / INVOICE_LOGO_RATIO;
  doc.addImage(INVOICE_LOGO_BASE64, "JPEG", marginX, 15, logoWidth, logoHeight);

  // --- Faixa de marca (azul-marinho + laranja) ---
  doc.setFillColor(11, 31, 77);
  doc.rect(0, 0, 210, 6, "F");
  doc.setFillColor(31, 176, 224);
  doc.rect(0, 6, 210, 1.2, "F");

  // --- Título e metadados ---
  doc.setTextColor(11, 31, 77);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("FATURA", rightX, 24, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(90, 90, 90);
  doc.text(`Nº: ${invoice.number}`, rightX, 31, { align: "right" });
  doc.text(
    `Data: ${formatDateTime(new Date(invoice.issueDate ?? invoice.dueDate))}`,
    rightX,
    36,
    { align: "right" },
  );

  // --- Dados da empresa (esquerda) ---
  const y = 48;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 20);
  doc.text(EMPRESA.nome, marginX, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  const moradaLinhas = doc.splitTextToSize(EMPRESA.morada, 90) as string[];
  doc.text(moradaLinhas, marginX, y + 5);
  let infoY = y + 5 + moradaLinhas.length * 4.5;
  if (EMPRESA.nif) {
    doc.text(`NIF: ${EMPRESA.nif}`, marginX, infoY);
    infoY += 4.5;
  }
  if (EMPRESA.telefone) doc.text(EMPRESA.telefone, marginX, infoY);

  // --- Dados do cliente (direita) ---
  const clientX = 130;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 20);
  doc.text("Faturar a:", clientX, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(60, 60, 60);
  doc.text(invoice.processo.client.name, clientX, y + 5);
  // Os dados vêm do registo do cliente; só aparece o que estiver preenchido.
  const linhasCliente = [
    invoice.processo.client.nif ? `NIF/BI: ${invoice.processo.client.nif}` : "",
    invoice.processo.client.telefone
      ? `Tel.: ${invoice.processo.client.telefone}`
      : "",
    invoice.processo.client.email,
  ].filter(Boolean);
  linhasCliente.forEach((linha, i) => doc.text(linha, clientX, y + 10 + i * 5));

  // --- Tabela ---
  const tableY = y + 30;
  const tableWidth = rightX - marginX;

  doc.setFillColor(11, 31, 77);
  doc.rect(marginX, tableY, tableWidth, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Processo", marginX + 3, tableY + 5.5);
  doc.text("Estado", marginX + 50, tableY + 5.5);
  doc.text("Qtd", marginX + 92, tableY + 5.5);
  doc.text("Preço", marginX + 112, tableY + 5.5);
  doc.text("Total", rightX - 3, tableY + 5.5, { align: "right" });

  const rowY = tableY + 8;
  const rowHeight = 9;
  doc.setFillColor(245, 245, 245);
  doc.rect(marginX, rowY, tableWidth, rowHeight, "F");

  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(invoice.processo.title, marginX + 3, rowY + 6);
  doc.text(INVOICE_STATUS_LABELS[invoice.status], marginX + 50, rowY + 6);
  doc.text("1", marginX + 92, rowY + 6);
  doc.text(formatAOA(invoice.amount), marginX + 112, rowY + 6);
  doc.text(formatAOA(invoice.amount), rightX - 3, rowY + 6, { align: "right" });

  // --- Totais ---
  const subtotal = invoice.amount;
  const iva = subtotal * IVA_RATE;
  const total = subtotal + iva;

  const totalsY = rowY + rowHeight + 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(60, 60, 60);
  doc.text(`Subtotal: ${formatAOA(subtotal)}`, rightX, totalsY, {
    align: "right",
  });
  doc.text(
    `IVA (${(IVA_RATE * 100).toFixed(0)}%): ${formatAOA(iva)}`,
    rightX,
    totalsY + 5.5,
    {
      align: "right",
    },
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 20);
  doc.text(`Total: ${formatAOA(total)}`, rightX, totalsY + 14, {
    align: "right",
  });

  // --- Controlo de parcelas (à esquerda dos totais) ---
  if (invoice.totalProcesso !== null && invoice.status !== "CANCELADA") {
    const boxY = totalsY - 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(20, 20, 20);
    doc.text(`${invoice.installment ?? 1}.ª fatura do processo`, marginX, boxY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text(
      `Total do processo: ${formatAOA(invoice.totalProcesso)}`,
      marginX,
      boxY + 6,
    );
    doc.text(
      `Já faturado antes: ${formatAOA(invoice.previouslyInvoiced ?? 0)}`,
      marginX,
      boxY + 11,
    );
    doc.text(
      `Valor desta fatura: ${formatAOA(invoice.amount)}`,
      marginX,
      boxY + 16,
    );

    doc.setFont("helvetica", "bold");
    doc.setTextColor(20, 20, 20);
    doc.text(
      (invoice.remaining ?? 0) > 0
        ? `Valor em falta: ${formatAOA(invoice.remaining ?? 0)}`
        : "Valor em falta: nada em falta",
      marginX,
      boxY + 22,
    );
  }

  doc.setFontSize(9);
  doc.text(invoice.paymentMethod || "", marginX, 269);

  // --- Rodapé ---
  doc.setDrawColor(210, 210, 210);
  doc.setDrawColor(31, 176, 224);
  doc.line(marginX, 275, marginX + 70, 275);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(140, 140, 140);
  doc.text(
    `${EMPRESA.nome} · Gerado automaticamente pelo sistema`,
    marginX,
    281,
  );
  doc.text(invoice.notes || "", marginX, 287);

  doc.save(`fatura-${invoice.number}.pdf`);
}
