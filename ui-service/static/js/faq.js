window.UMBB_FAQ = [
  // Les questions relatives à l'administration ne sont pas affichées dans la FAQ publique.
  {
    "category": "Découvrir le portail",
    "question": "À quoi sert le portail d’orientation UMBB ?",
    "answer": "Ce portail aide les étudiants à explorer le catalogue de l’Université M’Hamed Bougara : facultés, départements, spécialités, modules et informations de localisation des campus."
  },
  {
    "category": "Découvrir le portail",
    "question": "Comment consulter les facultés ?",
    "answer": "Ouvrez la rubrique « Facultés ». Vous pouvez parcourir les établissements et utiliser le champ de recherche pour filtrer par nom ou par code. Sélectionnez une faculté pour afficher ses détails."
  },
  {
    "category": "Découvrir le portail",
    "question": "Comment trouver une spécialité ?",
    "answer": "Ouvrez « Facultés », choisissez la faculté concernée, puis consultez la partie « Départements & Spécialités ». Vous pouvez utiliser le champ de recherche de la page pour retrouver un intitulé."
  },
  {
    "category": "Découvrir le portail",
    "question": "Comment rechercher un module ?",
    "answer": "Ouvrez la fiche de la faculté concernée et consultez les spécialités et leurs modules. Les coefficients sont affichés lorsqu’ils existent dans le catalogue."
  },
  {
    "category": "Découvrir le portail",
    "question": "Comment utiliser la carte des campus ?",
    "answer": "Dans la rubrique « Facultés » ou sur la fiche d’une faculté, consultez la carte interactive. Elle permet de visualiser les emplacements renseignés dans le portail."
  },
  {
    "category": "Assistant virtuel",
    "question": "Comment utiliser le chatbot ?",
    "answer": "Cliquez sur le bouton 💬 en bas à droite. Écrivez votre question ou choisissez l’une des suggestions. L’assistant peut rechercher des éléments présents dans le catalogue et vous proposer des liens."
  },
  {
    "category": "Assistant virtuel",
    "question": "Le chatbot répond-il à toutes les questions administratives ?",
    "answer": "Non. Il aide surtout à rechercher les informations du catalogue du portail. Pour les dates officielles, inscriptions, transferts, équivalences, dossiers et décisions administratives, vérifiez les annonces et services officiels de l’université."
  },
  {
    "category": "Assistant virtuel",
    "question": "Pourquoi le chatbot ne trouve-t-il pas ma spécialité ?",
    "answer": "Vérifiez l’orthographe et essayez un mot-clé plus court, le nom du département ou celui de la faculté. Si le résultat reste absent, l’information n’est peut-être pas encore enregistrée dans le catalogue."
  },
  {
    "category": "Données et accès",
    "question": "Les informations affichées sont-elles toujours à jour ?",
    "answer": "Le portail affiche les données enregistrées dans son catalogue. Pour confirmer une information officielle ou récente, notamment les calendriers et conditions d’accès, consultez les communications de l’UMBB ou contactez le service compétent."
  },
  {
    "category": "Données et accès",
    "question": "Où trouver les conditions d’admission et les dates d’inscription ?",
    "answer": "Ces informations peuvent dépendre de l’année universitaire et de la décision officielle. Elles ne sont pas garanties par le catalogue présenté ici : consultez les annonces officielles de l’UMBB et les services de scolarité."
  },
  {
    "category": "Données et accès",
    "question": "Que faire si une information est incorrecte ou manquante ?",
    "answer": "Signalez l’information au service responsable du portail ou à l’administration de la faculté concernée afin qu’elle puisse être vérifiée et mise à jour."
  }
];

// Exclure toute question de la catégorie Administration de la FAQ publique.
window.UMBB_FAQ = window.UMBB_FAQ.filter(item =>
  String(item.category || '').trim().toLowerCase() !== 'administration' &&
  !String(item.question || '').toLowerCase().includes('console d’administration')
);
