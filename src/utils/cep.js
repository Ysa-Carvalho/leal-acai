// Consulta o ViaCEP e devolve rua e bairro (ou null se não achar)
export async function buscarEnderecoPorCep(cep) {
  const numeros = cep.replace(/\D/g, "");
  if (numeros.length !== 8) return null;

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${numeros}/json/`);
    if (!resposta.ok) return null;

    const dados = await resposta.json();
    if (dados.erro) return null;

    return { rua: dados.logradouro, bairro: dados.bairro };
  } catch {
    // sem internet ou serviço fora do ar: a pessoa preenche na mão
    return null;
  }
}
