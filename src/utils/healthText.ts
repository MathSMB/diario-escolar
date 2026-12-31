import { Child, MedicalPrescription } from '../types';

const line = (label: string, value?: string) => (value ? `${label}: ${value}` : '');
const join = (lines: string[]) => lines.filter(Boolean).join('\n');

/** Ficha de emergência em texto, para mandar a quem está cuidando da criança. */
export const sosText = (child: Child, weight?: string): string =>
  join([
    `FICHA DE EMERGÊNCIA: ${child.name}`,
    line('Idade', child.age),
    line('Tipo sanguíneo', child.bloodType || 'Não informado'),
    line('Peso', weight),
    line('Alergias', child.allergies.length ? child.allergies.join('; ') : 'Nenhuma informada'),
    line('Convênio', child.healthInsurance),
    line('Pediatra', [child.pediatricianName, child.pediatricianPhone].filter(Boolean).join(' ')),
    line('Hospital', [child.referenceHospital, child.referenceHospitalPhone].filter(Boolean).join(' ')),
  ]);

export const prescriptionText = (item: MedicalPrescription, childName: string): string =>
  join([
    item.title,
    line('Criança', childName),
    line('Data', item.date),
    line('Médico(a)', [item.doctorName, item.doctorCrm].filter(Boolean).join(' ')),
    line('Remédios', item.medicationsSummary),
    line('Orientações', item.dosageInstructions),
  ]);
