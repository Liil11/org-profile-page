interface ErrorMessageProps {
  error: Error;
}

export function ErrorMessage({ error }: ErrorMessageProps) {
  return (
    <div role="alert" style={{ color: 'crimson' }}>
      <strong>Could not load feed.</strong>
      <pre>{error.message}</pre>
    </div>
  );
}