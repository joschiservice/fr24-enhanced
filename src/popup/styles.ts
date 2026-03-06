export const popupStyles = {
  app: {
    padding: 14,
    width: 380,
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, "Helvetica Neue", Arial'
  } as const,
  headerRow: {
    display: "flex",
    alignItems: "center",
    gap: 10
  } as const,
  h2: {
    margin: 0,
    fontSize: 16
  } as const,
  button: {
    fontSize: 12,
    padding: "8px 10px",
    borderRadius: 10,
    border: "1px solid #ddd",
    background: "#fff",
    cursor: "pointer"
  } as const,
  subtle: {
    fontSize: 12,
    opacity: 0.75
  } as const,
  labelTitle: {
    fontSize: 12,
    opacity: 0.75,
    marginBottom: 4
  } as const,
  input: {
    width: "100%",
    padding: "8px 10px",
    borderRadius: 10,
    border: "1px solid #ddd"
  } as const
}
