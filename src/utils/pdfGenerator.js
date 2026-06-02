import jsPDF from 'jspdf';

const PAGE_W = 210; // A4 mm
const PAGE_H = 297;
const MARGIN = 14;
const CONTENT_W = PAGE_W - MARGIN * 2;
const PRIMARY = [26, 86, 219]; // #1A56DB
const DARK = [17, 24, 39];
const GREY = [107, 114, 128];
const LIGHT_GREY = [229, 231, 235];

function addFooter(doc, pageNum, totalPages) {
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  doc.text('ProQAR', MARGIN, PAGE_H - 8);
  doc.text(`Page ${pageNum} of ${totalPages}`, PAGE_W - MARGIN, PAGE_H - 8, { align: 'right' });
  doc.setDrawColor(...LIGHT_GREY);
  doc.line(MARGIN, PAGE_H - 12, PAGE_W - MARGIN, PAGE_H - 12);
}

function dataUrlToBase64(dataUrl) {
  return dataUrl.split(',')[1];
}

function getImgFormat(dataUrl) {
  if (dataUrl.startsWith('data:image/png')) return 'PNG';
  return 'JPEG';
}

export async function generatePDFReport({ project, inspection, issues }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const totalPages = 1 + issues.length;

  // === COVER PAGE ===
  // Header bar
  doc.setFillColor(...PRIMARY);
  doc.rect(0, 0, PAGE_W, 42, 'F');

  // Logo text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(255, 255, 255);
  doc.text('ProQAR', MARGIN, 24);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(200, 215, 255);
  doc.text('Site Inspection & Quality Assurance Reporting', MARGIN, 34);

  // Cover body
  let y = 70;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...DARK);
  doc.text(project.name, MARGIN, y);

  y += 10;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...GREY);
  doc.text(project.location, MARGIN, y);

  // Divider
  y += 10;
  doc.setDrawColor(...LIGHT_GREY);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);

  // Inspection details
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...DARK);
  doc.text(inspection.title, MARGIN, y);

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...GREY);
  const inspDate = new Date(inspection.date || inspection.createdAt).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  doc.text(`Date: ${inspDate}`, MARGIN, y);

  y += 6;
  doc.text(`Total Issues: ${issues.length}`, MARGIN, y);

  y += 6;
  const openCount = issues.filter((i) => i.status === 'open').length;
  const resolvedCount = issues.filter((i) => i.status === 'resolved').length;
  const closedCount = issues.filter((i) => i.status === 'closed').length;
  doc.text(`Open: ${openCount}   Resolved: ${resolvedCount}   Closed: ${closedCount}`, MARGIN, y);

  // Stats boxes
  y += 20;
  const boxW = (CONTENT_W - 8) / 3;
  const boxes = [
    { label: 'Open', count: openCount, color: PRIMARY },
    { label: 'Resolved', count: resolvedCount, color: [5, 150, 105] },
    { label: 'Closed', count: closedCount, color: [107, 114, 128] },
  ];

  boxes.forEach((box, i) => {
    const bx = MARGIN + i * (boxW + 4);
    doc.setFillColor(...box.color);
    doc.roundedRect(bx, y, boxW, 24, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text(String(box.count), bx + boxW / 2, y + 13, { align: 'center' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(box.label, bx + boxW / 2, y + 20, { align: 'center' });
  });

  // Footer note
  y = PAGE_H - 50;
  doc.setFontSize(9);
  doc.setTextColor(...GREY);
  doc.text('Prepared with ProQAR', MARGIN, y);
  doc.text(`Generated: ${new Date().toLocaleString('en-CA')}`, MARGIN, y + 6);

  // Description if exists
  if (project.description) {
    y = 180;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...DARK);
    doc.text('Project Description', MARGIN, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...GREY);
    const descLines = doc.splitTextToSize(project.description, CONTENT_W);
    doc.text(descLines, MARGIN, y);
  }

  addFooter(doc, 1, totalPages);

  // === ISSUE PAGES ===
  for (let idx = 0; idx < issues.length; idx++) {
    const issue = issues[idx];
    doc.addPage();
    const pageNum = idx + 2;

    // Issue header bar
    doc.setFillColor(249, 250, 251);
    doc.rect(0, 0, PAGE_W, 28, 'F');
    doc.setDrawColor(...LIGHT_GREY);
    doc.line(0, 28, PAGE_W, 28);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...DARK);
    doc.text(`Issue #${idx + 1}`, MARGIN, 16);

    // Status badge
    const statusColors = {
      open: PRIMARY,
      resolved: [5, 150, 105],
      closed: [107, 114, 128],
    };
    const statusLabels = { open: 'Open', resolved: 'Resolved', closed: 'Closed' };
    const sColor = statusColors[issue.status] || PRIMARY;
    const statusLabel = statusLabels[issue.status] || issue.status;
    const badgeX = PAGE_W - MARGIN - 28;
    doc.setFillColor(...sColor);
    doc.roundedRect(badgeX, 9, 26, 10, 2, 2, 'F');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(statusLabel, badgeX + 13, 15.5, { align: 'center' });

    // Timestamp
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...GREY);
    const issueDate = new Date(issue.createdAt).toLocaleString('en-CA');
    doc.text(issueDate, MARGIN + 40, 16);

    // Image
    let imageY = 36;
    if (issue.imageBlob) {
      try {
        const imgData = issue.imageBlob;
        const format = getImgFormat(imgData);
        const imgB64 = dataUrlToBase64(imgData);

        // Calculate image dimensions to fit within content area
        const imgEl = await new Promise((res) => {
          const el = new Image();
          el.onload = () => res(el);
          el.onerror = () => res(null);
          el.src = imgData;
        });

        if (imgEl) {
          const aspectRatio = imgEl.naturalWidth / imgEl.naturalHeight;
          const maxImgH = 140;
          let imgW = CONTENT_W;
          let imgH = imgW / aspectRatio;
          if (imgH > maxImgH) {
            imgH = maxImgH;
            imgW = imgH * aspectRatio;
          }
          const imgX = MARGIN + (CONTENT_W - imgW) / 2;
          doc.addImage(imgB64, format, imgX, imageY, imgW, imgH);
          imageY += imgH + 8;
        }
      } catch {
        // Image failed to load — skip
        imageY += 10;
      }
    }

    // Notes section
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(MARGIN, imageY, CONTENT_W, 8, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...PRIMARY);
    doc.text('NOTES', MARGIN + 4, imageY + 5.5);

    imageY += 12;
    if (issue.notes && issue.notes.trim()) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...DARK);
      const noteLines = doc.splitTextToSize(issue.notes, CONTENT_W - 4);
      doc.text(noteLines, MARGIN + 2, imageY);
      imageY += noteLines.length * 5 + 4;
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(...GREY);
      doc.text('No notes added for this issue.', MARGIN + 2, imageY);
    }

    addFooter(doc, pageNum, totalPages);
  }

  return doc;
}
