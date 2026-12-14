async function parseApiResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const responseText = await response.text();
  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    if (response.status === 403) {
      throw new Error(
        "The API returned 403 Forbidden instead of JSON. Start PetShop with `npm start` and open http://localhost:3000; VS Code Live Server cannot run this backend."
      );
    }
    throw new Error(
      `The API returned a non-JSON response (HTTP ${response.status}). Start PetShop with \`npm start\` and open http://localhost:3000.`
    );
  }

  return result;
}
