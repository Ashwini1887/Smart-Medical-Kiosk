import React, { useState } from 'react';
import {
  FileCode2,
  Copy,
  Check,
  Download,
  ShieldCheck,
  ExternalLink,
  Layers,
  Sparkles,
} from 'lucide-react';
import { PatientProfile, PhysicianClinicalSummary } from '../types';

interface AbdmFhirExplorerProps {
  patient: PatientProfile;
  summary: PhysicianClinicalSummary | null;
}

export const AbdmFhirExplorer: React.FC<AbdmFhirExplorerProps> = ({
  patient,
  summary,
}) => {
  const [copied, setCopied] = useState(false);

  // Synthesize standard ABDM FHIR R4 document bundle
  const fhirBundle = {
    resourceType: 'Bundle',
    id: `abdm-encounter-${patient.tokenNumber.toLowerCase()}`,
    meta: {
      versionId: '1',
      lastUpdated: new Date().toISOString(),
      profile: [
        'https://nrces.in/ndhm/fhir/r4/StructureDefinition/ClinicalArtifact',
        'https://nrces.in/ndhm/fhir/r4/StructureDefinition/OPConsultRecord',
      ],
    },
    identifier: {
      system: 'https://healthid.abdm.gov.in/bundle',
      value: `AIIMS-OPD-${patient.tokenNumber}`,
    },
    type: 'document',
    timestamp: new Date().toISOString(),
    entry: [
      {
        fullUrl: `urn:uuid:patient-${patient.abhaId}`,
        resource: {
          resourceType: 'Patient',
          id: patient.abhaId,
          identifier: [
            {
              system: 'https://healthid.abdm.gov.in',
              value: patient.abhaId,
            },
          ],
          name: [{ text: patient.name }],
          telecom: [{ system: 'phone', value: patient.mobile }],
          gender: patient.gender.toLowerCase(),
          birthDate: `${2026 - patient.age}-01-01`,
        },
      },
      {
        fullUrl: `urn:uuid:encounter-${patient.tokenNumber}`,
        resource: {
          resourceType: 'Encounter',
          id: `enc-${patient.tokenNumber}`,
          status: 'in-progress',
          class: {
            system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
            code: 'AMB',
            display: 'ambulatory outpatient',
          },
          subject: {
            reference: `urn:uuid:patient-${patient.abhaId}`,
            display: patient.name,
          },
          serviceProvider: {
            display: 'All India Institute of Medical Sciences (AIIMS) New Delhi',
          },
        },
      },
      {
        fullUrl: 'urn:uuid:condition-chief-complaint',
        resource: {
          resourceType: 'Condition',
          clinicalStatus: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
                code: 'active',
              },
            ],
          },
          code: {
            coding: [
              {
                system: 'http://snomed.info/sct',
                code: '29857009',
                display: summary?.chiefComplaintSummary || 'Chest pain',
              },
            ],
            text: summary?.chiefComplaintSummary || 'Retrosternal chest discomfort',
          },
          subject: {
            reference: `urn:uuid:patient-${patient.abhaId}`,
          },
        },
      },
      {
        fullUrl: 'urn:uuid:observation-hba1c',
        resource: {
          resourceType: 'Observation',
          status: 'final',
          code: {
            coding: [
              {
                system: 'http://loinc.org',
                code: '4548-4',
                display: 'Hemoglobin A1c/Hemoglobin.total in Blood',
              },
            ],
            text: 'HbA1c',
          },
          subject: {
            reference: `urn:uuid:patient-${patient.abhaId}`,
          },
          valueQuantity: {
            value: 8.6,
            unit: '%',
            system: 'http://unitsofmeasure.org',
            code: '%',
          },
          interpretation: [
            {
              coding: [
                {
                  system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
                  code: 'H',
                  display: 'High',
                },
              ],
            },
          ],
        },
      },
    ],
  };

  const jsonString = JSON.stringify(summary?.fhirBundleJson || fhirBundle, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ABDM_FHIR_Bundle_${patient.tokenNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto py-5 px-4 space-y-5">
      {/* Top ABDM Specs Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-semibold border border-emerald-500/30 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ABDM National Health Information Exchange (HIE-CM)</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            FHIR R4 Clinical Artifact Bundle Viewer
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Standardized interoperable health record ready for secure exchange across hospitals under ABDM.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
            {copied ? 'Copied to Clipboard' : 'Copy FHIR JSON'}
          </button>

          <button
            onClick={handleDownload}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center shadow transition"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Download Bundle (.json)
          </button>
        </div>
      </div>

      {/* Code Inspector */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow-xl font-mono text-xs text-emerald-400 overflow-x-auto max-h-[600px]">
        <pre>{jsonString}</pre>
      </div>
    </div>
  );
};
