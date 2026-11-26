import { ClientError } from './client.service';

export function clientErrorMessage(error: unknown): string {
  if (!(error instanceof ClientError)) return 'Une erreur inattendue est survenue.';
  switch (error.code) {
    case 'validation': return 'Les données fournies sont invalides.';
    case 'access': return 'Vous ne disposez pas des droits nécessaires.';
    case 'not-found': return 'Cette fiche client est introuvable.';
    case 'conflict': return 'Un conflit empêche cette opération.';
    case 'address-rejected': return 'Le code postal et la ville ne correspondent pas.';
    case 'unavailable': return 'Le service est indisponible. Veuillez réessayer.';
    case 'invalid-response': return 'La réponse du service est inexploitable.';
    case 'unknown-write': return 'Le résultat est inconnu. Consultez les données avant de réessayer.';
    case 'storage': return 'Le stockage du mode simulé est inaccessible ou corrompu.';
  }
}
