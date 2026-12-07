
import { useState } from "react";
import { Search, Leaf, BookOpen } from "lucide-react";

const diseases = [
  {
    id: 1,
    name: "Fig Rust",
    fruit: "Fig",
    category: "Fungal disease",
    symptoms: "Rust-like spots or discoloration on leaves.",
    causes: "Disease information needs verification against the project's dataset and agricultural references.",
    management: "Follow locally recommended crop-management guidance after confirming the diagnosis."
  },
  {
    id: 2,
    name: "Stem Canker",
    fruit: "Dragon Fruit",
    category: "Disease label",
    symptoms: "Stem lesions or damaged areas may be observed.",
    causes: "The exact cause must be confirmed for the disease class used in your dataset.",
    management: "Remove affected material only according to verified agricultural guidance and seek expert advice."
  }
];

function DiseaseLibrary() {
  const [search, setSearch] = useState("");
  const [fruit, setFruit] = useState("All");
  const [selectedDisease, setSelectedDisease] = useState(null);

  const filteredDiseases = diseases.filter((disease) => {
    const matchesSearch = disease.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFruit =
      fruit === "All" || disease.fruit === fruit;

    return matchesSearch && matchesFruit;
  });

  return (
    <div className="library-page">
      <div className="library-heading">
        <div>
          <h1>Disease Library</h1>
          <p>Explore fruit diseases, symptoms and management information.</p>
        </div>
        <BookOpen size={35} />
      </div>

      <div className="library-filters">
        <div className="library-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search diseases..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={fruit}
          onChange={(e) => setFruit(e.target.value)}
        >
          <option value="All">All Fruits</option>
          <option value="Fig">Fig</option>
          <option value="Dragon Fruit">Dragon Fruit</option>
        </select>
      </div>

      <div className="disease-grid">
        {filteredDiseases.map((disease) => (
          <div className="disease-card" key={disease.id}>
            <div className="disease-icon">
              <Leaf size={28} />
            </div>

            <span className="disease-fruit">
              {disease.fruit}
            </span>

            <h3>{disease.name}</h3>
            <p>{disease.category}</p>

            <button
              onClick={() => setSelectedDisease(disease)}
            >
              View Details
            </button>
          </div>
        ))}
      </div>

      {filteredDiseases.length === 0 && (
        <p className="no-diseases">
          No matching diseases found.
        </p>
      )}

      {selectedDisease && (
        <div className="disease-modal">
          <div className="disease-modal-content">
            <button
              className="modal-close"
              onClick={() => setSelectedDisease(null)}
            >
              ×
            </button>

            <span>{selectedDisease.fruit}</span>
            <h2>{selectedDisease.name}</h2>

            <h4>Symptoms</h4>
            <p>{selectedDisease.symptoms}</p>

            <h4>Causes</h4>
            <p>{selectedDisease.causes}</p>

            <h4>Prevention and Management</h4>
            <p>{selectedDisease.management}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default DiseaseLibrary;
