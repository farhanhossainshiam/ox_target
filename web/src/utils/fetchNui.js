export async function fetchNui(eventName, data) {
  const resourceName = window.GetParentResourceName ? window.GetParentResourceName() : 'ox_target';
  try {
    const resp = await fetch(`https://${resourceName}/${eventName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify(data),
    });
    return await resp.json();
  } catch (error) {
    return false;
  }
}
