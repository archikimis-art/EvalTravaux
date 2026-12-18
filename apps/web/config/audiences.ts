import { getTrade, type TradeProfile } from "./trades";

/** Textes publics distincts : particulier qui demande un devis, professionnel qui veut des chantiers. */
export type TradeAudience = {
  seekerLead: string;
  /** Phrase après « À Lyon, ». */
  cityAngle: string;
  seekerDetail: string;
  seekerMeta: string;
  /** {ville} est remplacé par le nom de la ville. */
  seekerCityMeta: string;
  faq: { q: string; a: string };
  proTitle: string;
  proLead: string;
  proDetail: string;
  proMeta: string;
};

const AUDIENCES: Record<string, TradeAudience> = {
  plombier: {
    seekerLead:
      "Fuite, réseaux, salle de bains ou chauffe-eau : décrivez le symptôme et l'accès. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de plombiers et de professionnels sélectionnés.",
    cityAngle:
      "une demande de plomberie précise le symptôme, des photos et l'accès (étage, copropriété, coupure d'eau).",
    seekerDetail:
      "Le formulaire distingue le dépannage, la reprise des réseaux, la salle de bains et l'eau chaude. Ces précisions évitent un devis trop vague : le professionnel voit s'il s'agit d'une fuite, d'une pièce à refaire ou d'un appareil à remplacer.",
    seekerMeta:
      "Devis plombier : fuite, salle de bains, réseaux ou chauffe-eau. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis plombier à {ville} : fuite, réseaux ou salle de bains. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Que noter pour un devis de plomberie ?",
      a: "Le symptôme, depuis quand il dure, des photos, et l'accès au logement. Si l'eau est déjà coupée, dites-le.",
    },
    proTitle: "Demandes de plomberie pour les artisans",
    proLead:
      "Plombiers et entreprises : les demandes décrivent un dépannage, des réseaux, une salle de bains ou l'eau chaude. Vous lisez le chantier, puis vous décidez d'y répondre.",
    proDetail:
      "Chaque demande indique le type de travaux, la ville et ce que le particulier a pu préparer : symptôme, photos, étage ou coupure d'eau. Vous ne chiffrez que les chantiers qui correspondent à votre zone et à votre activité.",
    proMeta:
      "Artisans plombiers : recevez des demandes de dépannage, de salle de bains et d'eau chaude. Vous choisissez les chantiers auxquels répondre.",
  },
  electricien: {
    seekerLead:
      "Panne, tableau ou rénovation électrique : indiquez la surface et si le logement reste occupé. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits d'électriciens et de professionnels sélectionnés.",
    cityAngle:
      "une demande d'électricité indique la surface, le nombre de pièces et si le logement reste habité pendant les travaux.",
    seekerDetail:
      "Un dépannage, un tableau à reprendre et une rénovation complète ne se chiffrent pas de la même façon. Le formulaire sépare ces cas pour que le professionnel sache s'il vient pour une panne ou pour une installation.",
    seekerMeta:
      "Devis électricien : dépannage, tableau ou rénovation du logement. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis électricien à {ville} : panne, tableau ou rénovation. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Faut-il connaître la norme pour demander un devis ?",
      a: "Non. Décrivez la panne ou les pièces concernées. Le professionnel juge ce qu'il faut reprendre.",
    },
    proTitle: "Demandes d'électricité pour les électriciens",
    proLead:
      "Électriciens et entreprises : les demandes portent sur un dépannage, un tableau ou la rénovation d'un logement. Vous voyez la surface et l'occupation des lieux avant de répondre.",
    proDetail:
      "Le particulier précise le nombre de pièces et si le logement est occupé. Vous écartez ainsi les chantiers hors de votre zone ou hors de votre façon de travailler.",
    proMeta:
      "Électriciens : demandes de dépannage, de tableau et de rénovation. Vous lisez le chantier et vous choisissez d'y répondre.",
  },
  renovation: {
    seekerLead:
      "Isolation, ouvertures, chauffage, toiture ou ventilation : décrivez les lots concernés. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits d'entreprises et de professionnels sélectionnés.",
    cityAngle:
      "une demande de rénovation liste les lots (murs, ouvertures, chauffage, toiture, eau chaude ou ventilation) et la surface du logement.",
    seekerDetail:
      "Une rénovation se décrit lot par lot. Le formulaire demande la surface, les pièces et le niveau de finition, sans présenter un coût au mètre carré comme un prix de marché.",
    seekerMeta:
      "Devis rénovation : isolation, ouvertures, chauffage ou toiture. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis rénovation à {ville} : lots, surface et finition. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Un seul devis couvre-t-il toute la maison ?",
      a: "Vous indiquez les lots concernés. Chaque professionnel répond sur ce qu'il sait faire, pas forcément sur la maison entière.",
    },
    proTitle: "Demandes de rénovation pour les entreprises",
    proLead:
      "Entreprises de rénovation : les demandes détaillent les lots, la surface et les pièces. Vous lisez le programme, puis vous décidez de chiffrer.",
    proDetail:
      "Isolation, menuiseries, chauffage, toiture ou ventilation arrivent comme des demandes distinctes. Vous répondez sur votre lot, dans votre zone.",
    proMeta:
      "Entreprises de rénovation : recevez des demandes par lot, avec surface et pièces. Vous choisissez les chantiers à chiffrer.",
  },
  peintre: {
    seekerLead:
      "Murs, plafonds, papier peint ou portes : indiquez les surfaces et l'état des supports. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de peintres et de professionnels sélectionnés.",
    cityAngle:
      "une demande de peinture précise les surfaces, l'état des murs et si les teintes sont déjà choisies.",
    seekerDetail:
      "Peindre sur un support sain, déposer un papier peint ou reprendre des portes ne représente pas le même chantier. Ces trois cas sont séparés dans le formulaire.",
    seekerMeta:
      "Devis peintre : murs, plafonds, papier peint ou portes. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis peintre à {ville} : murs, plafonds ou papier peint. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Faut-il avoir choisi les couleurs ?",
      a: "Non. Indiquez si les teintes sont déjà choisies. Le professionnel peut chiffrer la préparation des supports sans cela.",
    },
    proTitle: "Demandes de peinture pour les peintres",
    proLead:
      "Peintres et entreprises : les demandes indiquent les surfaces, l'état des supports et si un papier peint est à déposer. Vous décidez ensuite de répondre.",
    proDetail:
      "Murs, plafonds, portes ou papier peint sont distingués. Vous voyez tout de suite si le chantier correspond à votre façon de travailler.",
    proMeta:
      "Peintres : demandes de murs, plafonds, papier peint et portes. Vous lisez les surfaces et vous choisissez d'y répondre.",
  },
  macon: {
    seekerLead:
      "Mur, dalle, ouverture, terrasse ou reprise : donnez les dimensions. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de maçons et de professionnels sélectionnés.",
    cityAngle:
      "une demande de maçonnerie donne les dimensions, l'accès du chantier et, si vous le savez, si le mur est porteur.",
    seekerDetail:
      "Ouvrir un mur, couler une dalle, reprendre une fissure ou poser un muret ne se préparent pas pareil. Le formulaire demande la surface ou la longueur, et ce qu'il faut faire des gravats.",
    seekerMeta:
      "Devis maçon : mur, dalle, ouverture, terrasse ou reprise. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis maçon à {ville} : dimensions, accès et gravats. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Faut-il savoir si le mur est porteur ?",
      a: "Si vous le savez, notez-le. Sinon, décrivez le mur et l'ouverture souhaitée : le maçon le vérifie avant de s'engager.",
    },
    proTitle: "Demandes de maçonnerie pour les entreprises",
    proLead:
      "Maçons et entreprises : les demandes précisent le poste, les dimensions et l'accès. Vous lisez le chantier avant de décider de le chiffrer.",
    proDetail:
      "Mur, dalle, ouverture, terrasse, clôture, enduit ou humidité arrivent séparément. Les cotes saisies par le particulier accompagnent la demande.",
    proMeta:
      "Maçons : demandes de murs, dalles, ouvertures et terrasses, avec les dimensions. Vous choisissez les chantiers.",
  },
  couvreur: {
    seekerLead:
      "Fuite, tuiles, étanchéité ou gouttières : indiquez le type de couverture et l'endroit du désordre. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de couvreurs et de professionnels sélectionnés.",
    cityAngle:
      "une demande de couverture précise le type de toit, l'endroit de la fuite et si un échafaudage est déjà en place.",
    seekerDetail:
      "Chercher une fuite, reprendre une zone ou refaire une toiture complète sont trois chantiers différents. Le formulaire les sépare. Aucun prix au mètre carré de charpente n'est présenté comme un prix de couverture.",
    seekerMeta:
      "Devis couvreur : fuite, tuiles, étanchéité ou gouttières. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis couvreur à {ville} : fuite, tuiles ou étanchéité. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Une fuite se décrit-elle sans monter sur le toit ?",
      a: "Oui. Notez la pièce, la tache et le type de couverture. Le couvreur juge s'il faut une recherche ou une reprise.",
    },
    proTitle: "Demandes de couverture pour les couvreurs",
    proLead:
      "Couvreurs et entreprises : les demandes distinguent la recherche de fuite, la reprise partielle et la toiture complète. Vous voyez le type de couverture avant de répondre.",
    proDetail:
      "Le particulier indique l'endroit du désordre et si un échafaudage existe déjà. Vous ne vous déplacez que pour les chantiers qui entrent dans votre zone.",
    proMeta:
      "Couvreurs : demandes de fuite, de reprise et de toiture. Le type de couverture est indiqué. Vous choisissez d'y répondre.",
  },
  carreleur: {
    seekerLead:
      "Sol ou faïence : indiquez la surface et s'il faut déposer l'ancien carrelage. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de carreleurs et de professionnels sélectionnés.",
    cityAngle:
      "une demande de carrelage donne la surface, dit si le carreau est déjà choisi et s'il faut déposer l'existant.",
    seekerDetail:
      "Poser sur un support prêt et déposer un ancien carrelage ne prennent pas le même temps. Le formulaire pose ces deux questions avant l'envoi.",
    seekerMeta:
      "Devis carreleur : sol ou faïence, avec ou sans dépose. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis carreleur à {ville} : surface, choix du carreau, dépose. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Faut-il avoir acheté le carrelage ?",
      a: "Non. Indiquez s'il est déjà choisi. Le professionnel peut chiffrer la pose, et la fourniture si vous le demandez.",
    },
    proTitle: "Demandes de carrelage pour les carreleurs",
    proLead:
      "Carreleurs : les demandes indiquent la surface, le support et la dépose éventuelle. Vous décidez de chiffrer celles qui vous conviennent.",
    proDetail:
      "Sol et faïence sont décrits à part. Vous voyez si le carreau est fourni par le particulier ou s'il reste à prévoir.",
    proMeta:
      "Carreleurs : demandes de sol et de faïence, avec surface et dépose. Vous choisissez les chantiers à chiffrer.",
  },
  menuisier: {
    seekerLead:
      "Fenêtres, portes, parquet ou agencement : donnez les dimensions et si vous fournissez le matériel. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de menuisiers et de professionnels sélectionnés.",
    cityAngle:
      "une demande de menuiserie précise les dimensions, le matériau souhaité et si la demande porte sur la pose seule ou aussi sur la fourniture.",
    seekerDetail:
      "Une fenêtre, une porte-fenêtre, une porte, un parquet ou un agencement ne se comptent pas de la même façon. Le formulaire demande les dimensions et le matériau, pièce par pièce.",
    seekerMeta:
      "Devis menuisier : fenêtres, portes, parquet ou agencement. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis menuisier à {ville} : dimensions, matériau, pose ou fourniture. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Les mesures doivent-elles être exactes ?",
      a: "Des dimensions approximatives suffisent pour la demande. Le menuisier relève les cotes définitives s'il répond.",
    },
    proTitle: "Demandes de menuiserie pour les menuisiers",
    proLead:
      "Menuisiers et entreprises : les demandes précisent l'ouvrage, les dimensions et le matériau. Vous choisissez les chantiers de votre zone.",
    proDetail:
      "Fenêtres, portes, parquet et agencement arrivent séparément, avec la mention pose seule ou fourniture comprise. Vous voyez le volume avant de répondre.",
    proMeta:
      "Menuisiers : demandes de fenêtres, portes, parquet et agencement. Dimensions et matériau sont indiqués.",
  },
  chauffagiste: {
    seekerLead:
      "Chaudière, poêle ou pompe à chaleur : indiquez l'énergie actuelle et la surface à chauffer. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de chauffagistes et de professionnels sélectionnés.",
    cityAngle:
      "une demande de chauffage précise l'énergie en place, la surface à chauffer et l'âge de l'installation.",
    seekerDetail:
      "L'entretien, le remplacement d'une chaudière, un poêle ou une pompe à chaleur ne répondent pas au même besoin. Le formulaire sépare ces cas, et demande si un chauffage au sol est concerné.",
    seekerMeta:
      "Devis chauffagiste : chaudière, poêle ou pompe à chaleur. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis chauffage à {ville} : énergie actuelle, surface, âge de l'installation. Estimation gratuite, puis jusqu'à 5 devis.",
    faq: {
      q: "Faut-il déjà connaître la puissance ?",
      a: "Non. La surface, l'énergie actuelle et l'âge de l'appareil suffisent pour que le chauffagiste voie le chantier.",
    },
    proTitle: "Demandes de chauffage pour les chauffagistes",
    proLead:
      "Chauffagistes : les demandes indiquent l'énergie, la surface et l'âge de l'installation. Vous décidez de répondre à l'entretien, au remplacement ou à la pompe à chaleur.",
    proDetail:
      "Chaudière gaz, chaudière bois, poêle, pompe à chaleur et chauffage au sol sont des demandes distinctes. Vous ne chiffrez que votre spécialité.",
    proMeta:
      "Chauffagistes : demandes de chaudière, poêle et pompe à chaleur. Énergie, surface et âge de l'installation sont indiqués.",
  },
  serrurier: {
    seekerLead:
      "Ouverture, cylindre ou porte blindée : indiquez le type de porte et si l'accès est bloqué. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de serruriers et de professionnels sélectionnés.",
    cityAngle:
      "une demande de serrurerie précise le type de porte, le besoin (ouverture, cylindre ou porte blindée) et si l'accès est bloqué maintenant.",
    seekerDetail:
      "Une porte claquée, un cylindre à changer et une porte blindée ne se traitent pas dans le même délai. Le formulaire demande le type de porte et le niveau de sécurité voulu.",
    seekerMeta:
      "Devis serrurier : ouverture, cylindre ou porte blindée. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis serrurier à {ville} : type de porte, cylindre ou blocage. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Une porte bloquée se décrit comment ?",
      a: "Indiquez le type de porte et si vous êtes bloqué dehors maintenant. Le serrurier voit l'urgence sans autre détail.",
    },
    proTitle: "Demandes de serrurerie pour les serruriers",
    proLead:
      "Serruriers : les demandes indiquent le type de porte et le besoin, ouverture, cylindre ou porte blindée. Vous choisissez les interventions de votre zone.",
    proDetail:
      "Le particulier précise si l'accès est bloqué et le niveau de sécurité recherché. Vous répondez aux demandes qui correspondent à votre activité.",
    proMeta:
      "Serruriers : demandes d'ouverture, de cylindre et de porte blindée. Le type de porte est indiqué. Vous choisissez d'y répondre.",
  },
  plaquiste: {
    seekerLead:
      "Cloisons, faux plafonds ou isolation intérieure : indiquez la surface et les pièces. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de plaquistes et de professionnels sélectionnés.",
    cityAngle:
      "une demande de plaquiste précise la surface, les pièces et si le chantier vise une cloison, un plafond ou une isolation.",
    seekerDetail:
      "Isoler un mur, des combles, des rampants ou un plancher bas ne se mesure pas comme une simple cloison. Le formulaire sépare ces ouvrages.",
    seekerMeta:
      "Devis plaquiste : cloisons, faux plafonds ou isolation intérieure. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis plaquiste à {ville} : surface, pièces, cloison ou isolation. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Isolation et cloison partent-elles dans la même demande ?",
      a: "Vous choisissez l'ouvrage principal. Les pièces et la surface permettent au plaquiste de voir le reste.",
    },
    proTitle: "Demandes de plâtrerie sèche pour les plaquistes",
    proLead:
      "Plaquistes : les demandes distinguent l'isolation, les cloisons et les faux plafonds. La surface et les pièces sont indiquées avant votre réponse.",
    proDetail:
      "Murs, combles, rampants et plancher bas arrivent comme des chantiers d'isolation. Cloisons et plafonds sont à part. Vous choisissez ce que vous posez.",
    proMeta:
      "Plaquistes : demandes d'isolation, de cloisons et de faux plafonds. Surface et pièces sont précisées.",
  },
  "plâtrier": {
    seekerLead:
      "Fissures ou enduit : décrivez l'état des murs et la surface. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de plâtriers et de professionnels sélectionnés.",
    cityAngle:
      "une demande de plâtrerie décrit l'état des murs, la surface à enduire et si une peinture doit suivre tout de suite.",
    seekerDetail:
      "Reboucher des fissures et reprendre un enduit sur une grande surface ne se préparent pas de la même façon. Le formulaire demande l'état des supports.",
    seekerMeta:
      "Devis plâtrier : fissures et enduit. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis plâtrier à {ville} : état des murs et surface à enduire. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "La peinture fait-elle partie de la demande ?",
      a: "Indiquez si une peinture suit juste après. Le plâtrier prépare alors le support en conséquence, ou s'arrête à l'enduit.",
    },
    proTitle: "Demandes d'enduit pour les plâtriers",
    proLead:
      "Plâtriers : les demandes décrivent les fissures, la surface et si une peinture suit. Vous décidez de répondre selon l'état des murs.",
    proDetail:
      "Le particulier indique l'état des supports. Vous voyez si le chantier est un rebouchage ou une reprise plus large.",
    proMeta:
      "Plâtriers : demandes de fissures et d'enduit, avec l'état des murs. Vous choisissez les chantiers à chiffrer.",
  },
  terrassier: {
    seekerLead:
      "Tranchée, plateforme ou évacuation de terre : indiquez la surface, la profondeur et l'accès des engins. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de terrassiers et de professionnels sélectionnés.",
    cityAngle:
      "une demande de terrassement donne la surface, la profondeur, l'accès des engins et l'endroit prévu pour la terre.",
    seekerDetail:
      "Ouvrir une tranchée, préparer une plateforme ou évacuer des terres ne mobilise pas les mêmes moyens. Le formulaire pose l'accès du terrain avant l'envoi.",
    seekerMeta:
      "Devis terrassier : tranchée, plateforme ou évacuation. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis terrassement à {ville} : surface, profondeur et accès des engins. Estimation gratuite, puis jusqu'à 5 devis.",
    faq: {
      q: "Faut-il un plan pour la demande ?",
      a: "La surface, la profondeur et l'accès suffisent pour décrire le chantier. Un plan peut être ajouté dans le message si vous l'avez.",
    },
    proTitle: "Demandes de terrassement pour les entreprises",
    proLead:
      "Terrassiers : les demandes précisent la surface, la profondeur et l'accès des engins. Vous choisissez les terrains qui vous conviennent.",
    proDetail:
      "Tranchée, plateforme et évacuation de terre sont séparées. Le particulier indique où la terre peut partir. Vous ne répondez qu'aux accès compatibles avec vos engins.",
    proMeta:
      "Terrassiers : demandes de tranchée, plateforme et évacuation, avec surface et accès. Vous choisissez les chantiers.",
  },
  paysagiste: {
    seekerLead:
      "Entretien, massifs ou aménagement du jardin : indiquez la surface et ce qui existe déjà. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits de paysagistes et de professionnels sélectionnés.",
    cityAngle:
      "une demande de paysagisme précise la surface du jardin, l'existant et si un arrosage est souhaité.",
    seekerDetail:
      "Entretenir une pelouse, créer des massifs ou reprendre les abords d'une maison sont trois niveaux de chantier. Le formulaire les distingue.",
    seekerMeta:
      "Devis paysagiste : entretien, massifs ou aménagement. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis paysagiste à {ville} : surface du jardin et existant. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Un entretien régulier se demande comme une création ?",
      a: "Non. Choisissez l'entretien, les massifs ou l'aménagement complet. Le paysagiste voit la nature de la mission.",
    },
    proTitle: "Demandes de jardin pour les paysagistes",
    proLead:
      "Paysagistes : les demandes indiquent la surface, l'existant et le niveau d'intervention, de l'entretien à l'aménagement. Vous choisissez votre zone.",
    proDetail:
      "Le particulier précise si un arrosage est souhaité. Vous distinguez ainsi une visite d'entretien d'un chantier de création.",
    proMeta:
      "Paysagistes : demandes d'entretien, de massifs et d'aménagement. Surface du jardin et existant sont indiqués.",
  },
  architecte: {
    seekerLead:
      "Esquisse, permis ou mission complète : décrivez les pièces, la surface et le terrain. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits d'architectes et de professionnels sélectionnés.",
    cityAngle:
      "une demande d'architecte décrit le programme (pièces, surface), le terrain ou le bien, et si un permis est déjà en cours.",
    seekerDetail:
      "Une esquisse, un dossier de permis et une mission complète jusqu'au chantier n'ont pas le même périmètre. Le formulaire vous fait choisir ce périmètre.",
    seekerMeta:
      "Devis architecte : esquisse, permis ou mission complète. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis architecte à {ville} : programme, terrain et permis. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Faut-il déjà un permis pour écrire ?",
      a: "Non. Indiquez si un permis est en cours. L'architecte voit s'il part d'une esquisse ou d'un dossier déjà déposé.",
    },
    proTitle: "Demandes d'étude pour les architectes",
    proLead:
      "Architectes : les demandes décrivent le programme, le bien et le niveau de mission. Vous décidez d'y répondre selon votre pratique.",
    proDetail:
      "Esquisse, permis et mission complète sont séparés. Vous voyez la surface et si une autorisation est déjà engagée.",
    proMeta:
      "Architectes : demandes d'esquisse, de permis et de mission complète. Le programme et le bien sont décrits.",
  },
  ravalement: {
    seekerLead:
      "Isolation par l'extérieur, ravalement ou nettoyage : indiquez la surface de façade et le nombre d'étages. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits d'entreprises et de professionnels sélectionnés.",
    cityAngle:
      "une demande de façade précise la surface, le nombre d'étages et les désordres visibles.",
    seekerDetail:
      "Nettoyer un mur, ravaler un enduit ou isoler par l'extérieur ne relèvent pas du même chantier. Le formulaire sépare ces trois demandes.",
    seekerMeta:
      "Devis ravalement : isolation par l'extérieur, façade ou nettoyage. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis façade à {ville} : surface, étages et désordres. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Un immeuble et une maison se décrivent pareil ?",
      a: "La surface et le nombre d'étages suffisent à distinguer les deux. Ajoutez les désordres que vous voyez : fissures, décollement, salissures.",
    },
    proTitle: "Demandes de façade pour les entreprises",
    proLead:
      "Entreprises de ravalement : les demandes indiquent la surface, les étages et les désordres. Vous choisissez les façades de votre zone.",
    proDetail:
      "Isolation par l'extérieur, ravalement et nettoyage arrivent comme des demandes distinctes. Vous ne chiffrez que les ouvrages que vous réalisez.",
    proMeta:
      "Entreprises de ravalement : demandes de façade, d'isolation par l'extérieur et de nettoyage. Surface et étages sont indiqués.",
  },
  ventilation: {
    seekerLead:
      "VMC simple flux, hygroréglable ou double flux : indiquez l'installation actuelle et les pièces humides. L'estimation est gratuite. Ensuite, jusqu'à 5 devis gratuits d'installateurs et de professionnels sélectionnés.",
    cityAngle:
      "une demande de ventilation précise la VMC en place, le nombre de pièces humides et les traces d'humidité.",
    seekerDetail:
      "Entretenir une VMC et poser un double flux ne se chiffrent pas ensemble. Le formulaire sépare le simple flux, l'hygroréglable, le double flux et l'entretien.",
    seekerMeta:
      "Devis ventilation : VMC simple flux, hygroréglable ou double flux. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    seekerCityMeta:
      "Devis VMC à {ville} : installation actuelle et pièces humides. Estimation gratuite, puis jusqu'à 5 devis de professionnels sélectionnés.",
    faq: {
      q: "Faut-il connaître le modèle de VMC ?",
      a: "Le type suffit : simple flux, hygroréglable ou double flux. Ajoutez les traces d'humidité si vous en voyez.",
    },
    proTitle: "Demandes de VMC pour les installateurs",
    proLead:
      "Installateurs de ventilation : les demandes indiquent la VMC actuelle, les pièces humides et les traces d'humidité. Vous choisissez d'y répondre.",
    proDetail:
      "Simple flux, hygro A, hygro B, double flux et entretien sont des demandes séparées. Vous ne proposez que les systèmes que vous posez.",
    proMeta:
      "Installateurs VMC : demandes de simple flux, d'hygroréglable et de double flux. L'installation actuelle est décrite.",
  },
};

export function getAudience(slug: string): TradeAudience | null {
  return AUDIENCES[slug] ?? null;
}

export function requireAudience(trade: TradeProfile): TradeAudience {
  const copy = getAudience(trade.slug);
  if (!copy) {
    throw new Error(`Texte manquant pour le métier ${trade.slug}`);
  }
  return copy;
}

export function customerCityLead(copy: TradeAudience, city: string): string {
  return `À ${city}, ${copy.cityAngle} L'estimation est gratuite. Jusqu'à 5 devis gratuits de professionnels sélectionnés autour de ${city} peuvent suivre.`;
}

export function customerDescription(trade: TradeProfile, city?: string): string {
  const copy = requireAudience(trade);
  if (!city) return copy.seekerMeta;
  return copy.seekerCityMeta.replaceAll("{ville}", city);
}

/** « de plombier » ou « d'électricien ». */
export function deMetier(label: string): string {
  const lower = label.toLowerCase();
  return /^[aeiouéèêëàâîïôûh]/i.test(lower) ? `d'${lower}` : `de ${lower}`;
}

export function audienceForSlug(slug: string): { trade: TradeProfile; copy: TradeAudience } | null {
  const trade = getTrade(slug);
  const copy = getAudience(slug);
  if (!trade || !copy) return null;
  return { trade, copy };
}
