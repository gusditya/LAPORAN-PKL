#!/usr/bin/env python3
"""Extract report chapters and embedded illustrations from a DOCX file."""

import argparse
import json
import posixpath
import re
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
}

CHAPTER_TITLES = [
    ("PENDAHULUAN", "Awal perjalanan", "Latar belakang, tujuan, dan manfaat praktik kerja lapangan."),
    ("TINJAUAN UMUM PERUSAHAAN", "Mengenal tempat praktik", "Mengenal profil, nilai, struktur, serta layanan One Step Solution Bali."),
    ("PELAKSANAAN PRAKTIK KERJA LAPANGAN", "Belajar melalui praktik", "Rencana kegiatan, pengalaman bulanan, dan proses pengerjaan proyek."),
    ("PENUTUP", "Refleksi dan harapan", "Kesimpulan pengalaman serta saran untuk industri dan sekolah."),
]
PAGE_LABELS = ["hlm. 1–5", "hlm. 6–10", "hlm. 11–84", "hlm. 85"]


def paragraph_text(element):
    return "".join(node.text or "" for node in element.findall(".//w:t", NS)).strip()


def chapter_index(text):
    match = re.fullmatch(r"BAB\s+(I|II|III|IV)", text.strip(), flags=re.IGNORECASE)
    return {"I": 0, "II": 1, "III": 2, "IV": 3}.get(match.group(1).upper()) if match else None


def extract(input_path, output_path):
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    image_dir = output_path.parent.parent / "assets" / "report"
    image_dir.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(input_path) as archive:
        root = ET.fromstring(archive.read("word/document.xml"))
        relationships = ET.fromstring(archive.read("word/_rels/document.xml.rels"))
        relation_targets = {
            relation.attrib["Id"]: posixpath.normpath(
                posixpath.join("word", relation.attrib["Target"])
            )
            for relation in relationships
            if relation.attrib.get("Target", "").startswith("media/")
        }

        paragraphs = []
        for element in root.findall(".//w:body//w:p", NS):
            text = paragraph_text(element)
            image_ids = [
                node.attrib["{" + NS["r"] + "}embed"]
                for node in element.findall(".//a:blip", NS)
                if node.attrib.get("{" + NS["r"] + "}embed") in relation_targets
            ]
            if text or image_ids:
                paragraphs.append({"text": text, "imageIds": image_ids})

        start = next(
            (
                index
                for index in range(len(paragraphs) - 1)
                if paragraphs[index]["text"].strip() == "BAB I"
                and paragraphs[index + 1]["text"].strip().upper() == "PENDAHULUAN"
            ),
            None,
        )
        if start is None:
            raise ValueError("Tidak dapat menemukan awal isi BAB I pada dokumen.")

        chapter_starts = [
            (index, chapter_index(item["text"]))
            for index, item in enumerate(paragraphs[start:], start)
            if chapter_index(item["text"]) is not None
        ]
        if len(chapter_starts) != 4:
            raise ValueError(f"Ditemukan {len(chapter_starts)} bab; laporan harus memiliki empat bab.")

        used_image_ids = {
            image_id
            for item in paragraphs[start:]
            for image_id in item["imageIds"]
        }
        copied_images = {}
        for relation_id, archive_path in relation_targets.items():
            if relation_id not in used_image_ids:
                continue
            filename = posixpath.basename(archive_path)
            destination = image_dir / filename
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(archive.read(archive_path))
            copied_images[relation_id] = "../assets/report/" + filename

        chapters = []
        for chapter_position, (start_index, number) in enumerate(chapter_starts):
            end_index = chapter_starts[chapter_position + 1][0] if chapter_position + 1 < len(chapter_starts) else len(paragraphs)
            section = paragraphs[start_index:end_index]
            title = CHAPTER_TITLES[number][0].title()
            subtitle, teaser = CHAPTER_TITLES[number][1:]
            body = section[2:]
            blocks = []
            for item in body:
                text = re.sub(r"\s+", " ", item["text"].replace("\uf0b7", "•")).strip()
                if text:
                    blocks.append({"type": "text", "text": text})
                for image_id in item["imageIds"]:
                    blocks.append({"type": "image", "src": copied_images[image_id]})

            for block_index, block in enumerate(blocks):
                if block["type"] != "image":
                    continue
                following = blocks[block_index + 1] if block_index + 1 < len(blocks) else None
                if following and following["type"] == "text" and re.match(r"^Gambar\s", following["text"], re.IGNORECASE):
                    block["caption"] = following["text"]

            chapters.append(
                {
                    "title": title,
                    "subtitle": subtitle,
                    "teaser": teaser,
                    "pageLabel": PAGE_LABELS[number],
                    "blocks": blocks,
                }
            )

    output_path.write_text(
        json.dumps({"title": "Laporan Praktik Kerja Lapangan", "chapters": chapters}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Berhasil mengekstrak {len(chapters)} bab ke {output_path}.")
    print(f"Ilustrasi laporan disimpan di {image_dir}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("docx", type=Path, help="jalur menuju dokumen sumber .docx")
    parser.add_argument("--output", type=Path, default=Path("content/report.json"), help="lokasi JSON hasil ekstraksi")
    args = parser.parse_args()
    if not args.docx.is_file():
        parser.error(f"dokumen tidak ditemukan: {args.docx}")
    extract(args.docx, args.output)


if __name__ == "__main__":
    main()
