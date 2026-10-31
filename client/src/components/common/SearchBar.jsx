import { useId, useState } from "react";
import { FiSearch } from "react-icons/fi";

export default function SearchBar({
  onSearch,
  initialValue = "",
  placeholder = "Search projects",
  label = "Search projects",
  buttonLabel = "Search",
}) {
  const inputId = useId();
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form className="fh-searchbar" role="search" onSubmit={handleSubmit}>
      <div className="fh-searchbar-field">
        <FiSearch className="fh-searchbar-icon" aria-hidden="true" />
        <label htmlFor={inputId} className="visually-hidden">
          {label}
        </label>
        <input
          id={inputId}
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          maxLength={100}
        />
      </div>
      <button type="submit" className="btn btn-primary px-4">
        {buttonLabel}
      </button>
    </form>
  );
}
