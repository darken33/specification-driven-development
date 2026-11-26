export const SITUATIONS = ['CELIBATAIRE', 'MARIE', 'DIVORCE', 'VEUF', 'PACSE'] as const;
export type SituationFamiliale = (typeof SITUATIONS)[number];

export interface Adresse {
  ligne1: string;
  ligne2?: string;
  codePostal: string;
  ville: string;
}

export interface Situation {
  situationFamiliale: SituationFamiliale;
  nombreEnfants: number;
}

export interface ClientCreate extends Adresse, Situation {
  nom: string;
  prenom: string;
}

export interface Client extends ClientCreate {
  id?: string;
}
