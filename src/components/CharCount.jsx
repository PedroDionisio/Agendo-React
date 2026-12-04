function CharCount({ id, length, max }) {
  return (
    <p id={id} className="text-right text-xs text-muted">
      {length}/{max}
      <span className="sr-only"> caracteres</span>
    </p>
  );
}

export default CharCount;
