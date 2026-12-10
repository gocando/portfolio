import PageHeader, { FileNav } from "../components/layout/PageHeader";
import SubjectDossier from "../components/SubjectDossier";

export default function Dossier() {
  return (
    <>
      <PageHeader
        code="01"
        name="Dossier"
        plain="About"
        meta={[
          ["SUBJECT", "OCANDO, GRECIA"],
          ["BASE", "ORLANDO, FL"],
          ["CLASS", "DEFENSIVE"],
          ["STATUS", "ACTIVE"],
        ]}
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SubjectDossier />
      </div>
      <FileNav path="/dossier" />
    </>
  );
}
