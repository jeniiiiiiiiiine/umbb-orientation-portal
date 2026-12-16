from django.core.management.base import BaseCommand
from catalog.models import Faculty, Department, Specialty, Module


UMBB_SEED_DATA = [
    {
        "code": "FS",
        "name": "Faculté des Sciences",
        "slogan": "Sciences Fondamentales, Informatique & Mathématiques",
        "address": "Route de la Gare Ferroviaire, 35000 Boumerdès",
        "latitude": 36.7518,
        "longitude": 3.4692,
        "image_url": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80",
        "description": "Formation supérieure et recherche scientifique en Informatique, Mathématiques, Physique, Chimie, Biologie et STAPS.",
        "departments": [
            {
                "name": "Département d'Informatique",
                "slogan": "Génie Logiciel, Intelligence Artificielle & Systèmes Distribués",
                "specialties": [
                    {
                        "name": "Systèmes Informatiques (ISIL)",
                        "level": "Licence",
                        "duration": "3 ans",
                        "objectives": "Conception d'applications web/mobiles, bases de données et architectures logicielles.",
                        "modules": [
                            {"code": "INF301", "name": "Génie Logiciel & UML", "semester": "S5", "coefficient": 3, "credits": 6},
                            {"code": "INF302", "name": "Bases de Données Avancées", "semester": "S5", "coefficient": 3, "credits": 6},
                            {"code": "INF303", "name": "Réseaux & Protocoles TCP/IP", "semester": "S5", "coefficient": 2, "credits": 4},
                        ],
                    },
                    {
                        "name": "Ingénierie des Systèmes d'Information et du Logiciel",
                        "level": "Master",
                        "duration": "2 ans",
                        "objectives": "Architectures microservices, cloud computing, DevOps et sécurité applicative.",
                        "modules": [
                            {"code": "M1-ARC", "name": "Architectures Microservices & Cloud", "semester": "S1", "coefficient": 3, "credits": 6},
                            {"code": "M1-IA", "name": "Apprentissage Automatique (Machine Learning)", "semester": "S1", "coefficient": 3, "credits": 6},
                        ],
                    },
                ],
            },
            {
                "name": "Département de Mathématiques",
                "slogan": "Analyse, Probabilités & Modélisation",
                "specialties": [
                    {
                        "name": "Mathématiques Appliquées",
                        "level": "Licence",
                        "duration": "3 ans",
                        "objectives": "Analyse numérique, recherche opérationnelle et statistiques appliquées.",
                        "modules": [
                            {"code": "MAT301", "name": "Analyse Numérique Matricielle", "semester": "S5", "coefficient": 3, "credits": 6},
                            {"code": "MAT302", "name": "Probabilités & Processus Stochastiques", "semester": "S5", "coefficient": 3, "credits": 6},
                        ],
                    }
                ],
            },
        ],
    },
    {
        "code": "FHC",
        "name": "Faculté des Hydrocarbures et de la Chimie",
        "slogan": "Pôle d'Excellence Énergétique & Pétrochimique",
        "address": "Avenue de l'Indépendance, 35000 Boumerdès",
        "latitude": 36.7635,
        "longitude": 3.4735,
        "image_url": "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80",
        "description": "Formation d'ingénieurs et cadres spécialisés dans l'exploration, le forage, le raffinage, la pétrochimie et l'automatisation.",
        "departments": [
            {
                "name": "Département Génie des Procédés Chimiques et Pharmaceutiques",
                "slogan": "Raffinage, Pétrochimie & Génie Pharmaceutique",
                "specialties": [
                    {
                        "name": "Génie du Raffinage et Pétrochimie",
                        "level": "Ingénieur",
                        "duration": "5 ans",
                        "objectives": "Maîtrise des unités de traitement du pétrole brut, catalyse et procédés propres.",
                        "modules": [
                            {"code": "GPC401", "name": "Thermodynamique des Équilibres", "semester": "S7", "coefficient": 3, "credits": 6},
                            {"code": "GPC402", "name": "Opérations Unitaires de Séparation", "semester": "S7", "coefficient": 3, "credits": 6},
                        ],
                    }
                ],
            },
            {
                "name": "Département Automatisation et Électrification",
                "slogan": "Contrôle Industriel & Instrumentation Pétrolière",
                "specialties": [
                    {
                        "name": "Automatique et Informatique Industrielle",
                        "level": "Master",
                        "duration": "2 ans",
                        "objectives": "Supervision SCADA, automates programmables et régulation avancée.",
                        "modules": [
                            {"code": "AUT501", "name": "Commande Optimale & Prédictive", "semester": "S1", "coefficient": 3, "credits": 6},
                            {"code": "AUT502", "name": "Réseaux Locaux Industriels", "semester": "S1", "coefficient": 2, "credits": 5},
                        ],
                    }
                ],
            },
        ],
    },
    {
        "code": "FT",
        "name": "Faculté de Technologie",
        "slogan": "Sciences de l'Ingénieur & Innovation Industrielle",
        "address": "Cité Frantz Fanon, 35000 Boumerdès",
        "latitude": 36.7562,
        "longitude": 3.4605,
        "image_url": "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80",
        "description": "Génie mécanique, génie civil, génie électrique, génie des matériaux et maintenance industrielle.",
        "departments": [
            {
                "name": "Département de Génie Mécanique",
                "slogan": "Énergétique, Construction Mécanique & Matériaux",
                "specialties": [
                    {
                        "name": "Construction Mécanique",
                        "level": "Licence",
                        "duration": "3 ans",
                        "objectives": "CAO/DAO, résistance des matériaux et fabrication mécanique.",
                        "modules": [
                            {"code": "MEC301", "name": "Résistance des Matériaux (RDM)", "semester": "S5", "coefficient": 3, "credits": 6},
                            {"code": "MEC302", "name": "Conception Assistée par Ordinateur", "semester": "S5", "coefficient": 2, "credits": 5},
                        ],
                    }
                ],
            },
            {
                "name": "Département de Génie Civil",
                "slogan": "Structures, Géotechnique & Ouvrages d'Art",
                "specialties": [
                    {
                        "name": "Structures et Ouvrages d'Art",
                        "level": "Master",
                        "duration": "2 ans",
                        "objectives": "Calcul sismique des structures en béton armé et charpente métallique.",
                        "modules": [
                            {"code": "GC501", "name": "Dynamique des Structures & Génie Parasismique", "semester": "S1", "coefficient": 3, "credits": 6},
                        ],
                    }
                ],
            },
        ],
    },
    {
        "code": "IGEE",
        "name": "Institut de Génie Électrique et Électronique",
        "slogan": "Ex-INELEC • Enseignement Intégral en Langue Anglaise",
        "address": "Boulevard de l'Indépendance, 35000 Boumerdès",
        "latitude": 36.7585,
        "longitude": 3.4718,
        "image_url": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
        "description": "Institut national de référence en génie électrique, télécommunications, électronique embarquée et génie informatique.",
        "departments": [
            {
                "name": "Department of Electronics & Telecommunications",
                "slogan": "Embedded Systems, RF & Digital Signal Processing",
                "specialties": [
                    {
                        "name": "Computer & Embedded Systems Engineering",
                        "level": "Master",
                        "duration": "2 ans",
                        "objectives": "Design of FPGA/SoC architectures, real-time OS and IoT protocols.",
                        "modules": [
                            {"code": "EE510", "name": "Digital Signal Processing (DSP)", "semester": "S1", "coefficient": 3, "credits": 6},
                            {"code": "EE512", "name": "Embedded Linux & Real-Time Systems", "semester": "S1", "coefficient": 3, "credits": 6},
                        ],
                    }
                ],
            }
        ],
    },
    {
        "code": "FSECSG",
        "name": "Faculté des Sciences Économiques, Commerciales et des Sciences de Gestion",
        "slogan": "Management, Finance d'Entreprise & Commerce International",
        "address": "Avenue de l'Indépendance, 35000 Boumerdès",
        "latitude": 36.7627,
        "longitude": 3.4747,
        "image_url": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80",
        "description": "Formation en sciences économiques, management des organisations, finance, comptabilité et audit.",
        "departments": [
            {
                "name": "Département des Sciences de Gestion",
                "slogan": "Management Stratégique & Entrepreneuriat",
                "specialties": [
                    {
                        "name": "Management des Ressources Humaines",
                        "level": "Licence",
                        "duration": "3 ans",
                        "objectives": "Gestion des compétences, droit du travail et pilotage social.",
                        "modules": [
                            {"code": "GES301", "name": "Gestion Prévisionnelle des Emplois", "semester": "S5", "coefficient": 3, "credits": 6},
                        ],
                    }
                ],
            }
        ],
    },
    {
        "code": "FDSP",
        "name": "Faculté de Droit et des Sciences Politiques",
        "slogan": "Sciences Juridiques, Droit des Affaires & Relations Internationales",
        "address": "Pôle Universitaire de Boudouaou, Boumerdès",
        "latitude": 36.7265,
        "longitude": 3.4085,
        "image_url": "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80",
        "description": "Formation en droit public, droit privé, droit des affaires et sciences politiques.",
        "departments": [
            {
                "name": "Département de Droit",
                "slogan": "Droit Public & Droit Privé",
                "specialties": [
                    {
                        "name": "Droit des Affaires",
                        "level": "Master",
                        "duration": "2 ans",
                        "objectives": "Droit des sociétés, fiscalité des entreprises et arbitrage commercial.",
                        "modules": [
                            {"code": "DRT501", "name": "Droit Commercial Approfondi", "semester": "S1", "coefficient": 3, "credits": 6},
                        ],
                    }
                ],
            }
        ],
    },
]


class Command(BaseCommand):
    help = "Seeds initial UMBB faculties, departments, specialties, and modules."

    def handle(self, *args, **options):
        created_count = 0
        for fac_data in UMBB_SEED_DATA:
            departments_data = fac_data.pop("departments", [])
            faculty, created = Faculty.objects.get_or_create(
                code=fac_data["code"],
                defaults=fac_data,
            )
            if created:
                created_count += 1

            for dept_data in departments_data:
                specs_data = dept_data.pop("specialties", [])
                dept, _ = Department.objects.get_or_create(
                    faculty=faculty,
                    name=dept_data["name"],
                    defaults={"slogan": dept_data.get("slogan", "")},
                )
                for spec_data in specs_data:
                    mods_data = spec_data.pop("modules", [])
                    spec, _ = Specialty.objects.get_or_create(
                        department=dept,
                        name=spec_data["name"],
                        defaults={
                            "level": spec_data.get("level", "Licence"),
                            "duration": spec_data.get("duration", "3 ans"),
                            "objectives": spec_data.get("objectives", ""),
                        },
                    )
                    for mod_data in mods_data:
                        Module.objects.get_or_create(
                            specialty=spec,
                            name=mod_data["name"],
                            defaults={
                                "code": mod_data.get("code", ""),
                                "semester": mod_data.get("semester", "S1"),
                                "coefficient": mod_data.get("coefficient", 2),
                                "credits": mod_data.get("credits", 4),
                            },
                        )

        total = Faculty.objects.count()
        self.stdout.write(
            self.style.SUCCESS(
                f"[django-api] Seeded UMBB catalog successfully (total faculties={total}, newly created={created_count})."
            )
        )
