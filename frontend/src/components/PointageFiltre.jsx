import { useState } from "react";

export default function PointageFiltre({ onFilter, onReset }) {
  const [filterType, setFilterType] = useState("month");
  const [filterDate, setFilterDate] = useState("");

  const handleFilter = () => {
    onFilter(filterType, filterDate);
  };

  const handleReset = () => {
    setFilterType("month");
    setFilterDate("");
    onReset();
  };

  return (
    <div style={{ marginBottom: "15px", display: "flex", gap: "10px" }}>

      <select
        value={filterType}
        onChange={(e) => {
          setFilterType(e.target.value);
          setFilterDate("");
        }}
      >
        <option value="day">Jour</option>
        <option value="month">Mois</option>
        <option value="year">Année</option>
      </select>

      <input
        type={
          filterType === "day"
            ? "date"
            : filterType === "month"
            ? "month"
            : "number"
        }
        value={filterDate}
        onChange={(e) => setFilterDate(e.target.value)}
      />

      <button onClick={handleFilter}>Filtrer</button>
      <button onClick={handleReset}>Reset</button>

    </div>
  );
}