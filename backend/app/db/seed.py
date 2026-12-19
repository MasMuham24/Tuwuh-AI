from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.disease import Disease
from app.models.plant import Plant

PLANTS_DATA = [
    {
        "name": "Padi",
        "scientific_name": "Oryza sativa",
        "slug": "padi",
        "description": "Tanaman pangan penghasil beras yang dibudidayakan secara luas di lahan sawah dan lahan kering.",
    },
    {
        "name": "Jagung",
        "scientific_name": "Zea mays",
        "slug": "jagung",
        "description": "Tanaman serealia serbaguna sebagai sumber karbohidrat, pakan ternak, dan bahan baku industri.",
    },
    {
        "name": "Cabai",
        "scientific_name": "Capsicum annuum",
        "slug": "cabai",
        "description": "Tanaman hortikultura bernilai ekonomi tinggi yang rentan terhadap penyakit jamur, bakteri, dan virus.",
    },
    {
        "name": "Tomat",
        "scientific_name": "Solanum lycopersicum",
        "slug": "tomat",
        "description": "Tanaman sayuran buah dari keluarga Solanaceae yang peka terhadap kelembapan tinggi dan patogen daun.",
    },
    {
        "name": "Kentang",
        "scientific_name": "Solanum tuberosum",
        "slug": "kentang",
        "description": "Tanaman umbi dataran tinggi yang membutuhkan pengendalian ketat terhadap penyakit busuk daun.",
    },
    {
        "name": "Pisang",
        "scientific_name": "Musa paradisiaca",
        "slug": "pisang",
        "description": "Tanaman buah tropis tahunan yang sering terdampak layu vaskular dan bercak daun.",
    },
]

DISEASES_DATA = [
    {
        "plant_slug": "padi",
        "name": "Blas Padi",
        "slug": "blas-padi",
        "description": "Penyakit jamur Pyricularia oryzae yang menimbulkan bercak berbentuk belah ketupat pada daun dan leher malai.",
    },
    {
        "plant_slug": "padi",
        "name": "Hawar Daun Bakteri",
        "slug": "hawar-daun-bakteri",
        "description": "Infeksi bakteri Xanthomonas oryzae yang menyebabkan garis kekuningan hingga mengering dari tepi daun padi.",
    },
    {
        "plant_slug": "padi",
        "name": "Bercak Coklat Padi",
        "slug": "bercak-coklat-padi",
        "description": "Penyakit jamur Bipolaris oryzae dengan bercak coklat oval pada daun, sering muncul pada lahan kurang hara.",
    },
    {
        "plant_slug": "jagung",
        "name": "Karat Daun Jagung",
        "slug": "karat-daun-jagung",
        "description": "Penyakit jamur Puccinia sorghi yang membentuk pustul berwarna coklat kemerahan seperti karat pada permukaan daun.",
    },
    {
        "plant_slug": "jagung",
        "name": "Hawar Daun Jagung",
        "slug": "hawar-daun-jagung",
        "description": "Infeksi jamur Exserohilum turcicum yang memicu lesi memanjang berwarna abu-abu kehijauan pada daun jagung.",
    },
    {
        "plant_slug": "jagung",
        "name": "Bulai Jagung",
        "slug": "bulai-jagung",
        "description": "Penyakit oomycete Peronosclerospora yang menyebabkan klorosis memanjang dan lapisan putih pada bawah daun.",
    },
    {
        "plant_slug": "cabai",
        "name": "Antraknosa Cabai",
        "slug": "antraknosa-cabai",
        "description": "Penyakit patek akibat jamur Colletotrichum yang menimbulkan bercak cekung kehitaman dan pembusukan buah.",
    },
    {
        "plant_slug": "cabai",
        "name": "Bercak Daun Cabai",
        "slug": "bercak-daun-cabai",
        "description": "Infeksi jamur Cercospora capsici yang menghasilkan bercak bulat dengan bagian tengah keabu-abuan pada daun.",
    },
    {
        "plant_slug": "cabai",
        "name": "Keriting Daun Cabai",
        "slug": "keriting-daun-cabai",
        "description": "Gangguan virus (seperti Begomovirus) yang ditularkan kutu kebul sehingga daun mengeriting dan menguning.",
    },
    {
        "plant_slug": "tomat",
        "name": "Bercak Kering Tomat",
        "slug": "bercak-kering-tomat",
        "description": "Penyakit jamur Alternaria solani dengan pola cincin konsentris gelap pada daun tua dan batang.",
    },
    {
        "plant_slug": "tomat",
        "name": "Busuk Daun Tomat",
        "slug": "busuk-daun-tomat",
        "description": "Serangan Phytophthora infestans yang menyebabkan bercak basah gelap cepat meluas pada daun, batang, dan buah.",
    },
    {
        "plant_slug": "tomat",
        "name": "Layu Fusarium Tomat",
        "slug": "layu-fusarium-tomat",
        "description": "Infeksi jamur tular tanah Fusarium oxysporum yang menyumbat pembuluh angkut dan membuat tanaman layu.",
    },
    {
        "plant_slug": "kentang",
        "name": "Busuk Daun Kentang",
        "slug": "busuk-daun-kentang",
        "description": "Penyakit Phytophthora infestans yang menyebabkan nekrosis basah pada daun dan pembusukan umbi kentang.",
    },
    {
        "plant_slug": "kentang",
        "name": "Bercak Kering Kentang",
        "slug": "bercak-kering-kentang",
        "description": "Infeksi Alternaria solani yang membentuk bercak coklat tua berpola konsentris pada daun kentang.",
    },
    {
        "plant_slug": "pisang",
        "name": "Layu Panama",
        "slug": "layu-panama",
        "description": "Penyakit tular tanah Fusarium oxysporum f.sp. cubense yang membuat daun menguning dari tepi lalu rebah.",
    },
    {
        "plant_slug": "pisang",
        "name": "Bercak Daun Sigatoka",
        "slug": "bercak-daun-sigatoka",
        "description": "Penyakit jamur Pseudocercospora yang memicu garis-garis kuning hingga nekrosis coklat pada daun pisang.",
    },
]


def seed_catalog(db: Session) -> dict[str, int]:
    plants_created = 0
    diseases_created = 0
    plant_by_slug: dict[str, Plant] = {}

    for item in PLANTS_DATA:
        plant = db.scalar(select(Plant).where(Plant.slug == item["slug"]))
        if plant is None:
            plant = Plant(**item)
            db.add(plant)
            db.flush()
            plants_created += 1
        plant_by_slug[item["slug"]] = plant

    for item in DISEASES_DATA:
        existing = db.scalar(select(Disease).where(Disease.slug == item["slug"]))
        if existing is not None:
            continue

        plant = plant_by_slug.get(item["plant_slug"])
        disease = Disease(
            plant_id=plant.id if plant else None,
            name=item["name"],
            slug=item["slug"],
            description=item["description"],
        )
        db.add(disease)
        diseases_created += 1

    db.commit()
    return {
        "plants_created": plants_created,
        "diseases_created": diseases_created,
    }


def main() -> None:
    db = SessionLocal()
    try:
        summary = seed_catalog(db)
        print(
            f"Seed selesai: {summary['plants_created']} plants baru, "
            f"{summary['diseases_created']} diseases baru."
        )
    finally:
        db.close()


if __name__ == "__main__":
    main()
