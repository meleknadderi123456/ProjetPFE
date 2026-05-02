export default function Unauthorized() {
  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h2>⛔ Accès refusé</h2>
      <p>Vous n'avez pas la permission d'accéder à cette page.</p>
      <button onClick={() => window.location = "/"}>Retour</button>
    </div>
  );
}