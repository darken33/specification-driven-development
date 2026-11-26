// Jeu de données de démonstration (DevFest Paris) pour connaissance-client.
// Base "admin", collection "connaissanceclient" (cf. ClientDb.java, application.yml).
// Idempotent : chaque fiche a un _id fixe, relancer le script ne crée pas de doublon.
// Contraintes du contrat OpenAPI : noms/villes sans accent ni chiffre, code postal sur 5 caractères.
// Jeu volontairement DIFFÉRENT du mock du front (Martin, Bernard, Dubois, Petit, Robert) pour que
// la bascule vers le vrai backend se voie immédiatement à l'écran.

const CLASS = 'com.sqli.workshop.ddd.connaissance.client.db.ClientDb';

const clients = [
  ['11111111-0000-4000-8000-000000000001', 'Lefevre',  'Margaux', '12 rue de Rivoli',          null,            '75001', 'Paris',              'CELIBATAIRE', 0],
  ['11111111-0000-4000-8000-000000000002', 'Moreau',   'Hugo',    '8 avenue Victor Hugo',      'Batiment B',    '92100', 'Boulogne Billancourt','MARIE',       2],
  ['11111111-0000-4000-8000-000000000003', 'Garnier',  'Ines',    '3 place du Marche',         null,            '78000', 'Versailles',         'PACSE',       1],
  ['11111111-0000-4000-8000-000000000004', 'Roussel',  'Theo',    '27 rue Nationale',          'Appartement 4', '59000', 'Lille',              'DIVORCE',     1],
  ['11111111-0000-4000-8000-000000000005', 'Fontaine', 'Jade',    '5 quai des Chartrons',      null,            '33000', 'Bordeaux',           'CELIBATAIRE', 0],
  ['11111111-0000-4000-8000-000000000006', 'Mercier',  'Louis',   '41 cours Lafayette',        null,            '69003', 'Lyon',               'MARIE',       3],
  ['11111111-0000-4000-8000-000000000007', 'Blanchard','Zoe',     '16 boulevard de la Liberte',null,            '44000', 'Nantes',             'VEUF',        2],
  ['11111111-0000-4000-8000-000000000008', 'Perrin',   'Adam',    '9 rue du Capitole',         'Etage 2',       '31000', 'Toulouse',           'PACSE',       0],
];

const col = db.getSiblingDB('admin').getCollection('connaissanceclient');

if (typeof RESET !== 'undefined' && RESET === '1') {
  print('RESET : suppression de la collection connaissanceclient');
  col.drop();
}

let upserts = 0;
clients.forEach(([_id, nom, prenom, ligne1, ligne2, codePostal, ville, situationFamiliale, nombreEnfants]) => {
  const doc = { nom, prenom, ligne1, codePostal, ville, situationFamiliale, nombreEnfants, _class: CLASS };
  if (ligne2) doc.ligne2 = ligne2;
  const r = col.replaceOne({ _id }, { _id, ...doc }, { upsert: true });
  upserts += r.upsertedCount + r.modifiedCount;
});

print(`OK : ${clients.length} fiches en base (${upserts} créées ou mises à jour), total collection = ${col.countDocuments()}`);
