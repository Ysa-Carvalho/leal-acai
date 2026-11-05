import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import Input from "../../components/atoms/Input/Input";
import Button from "../../components/atoms/Button/Button";
import {
  getCarrinho,
  salvarCarrinho,
  limparCarrinho,
  salvarItem,
  buscarPorId,
  listar,
  gerarId,
  COLECOES,
} from "../../services/storage";
import { STATUS_PEDIDO } from "../../data/modelos";
import { detalharItem, formatarPreco } from "../../utils/carrinho";
import { montarMensagem, montarLinkWhatsapp } from "../../utils/whatsapp";
import { buscarEnderecoPorCep } from "../../utils/cep";
import styles from "./FinalizarPedido.module.css";

export default function FinalizarPedido() {
  const { unidadeId } = useOutletContext();

  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [cep, setCep] = useState("");
  const [rua, setRua] = useState("");
  const [numero, setNumero] = useState("");
  const [bairro, setBairro] = useState("");
  const [complemento, setComplemento] = useState("");
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [avisoCep, setAvisoCep] = useState("");
  const [erros, setErros] = useState({});
  const [carrinho, setCarrinho] = useState(() => getCarrinho());
  const [pedidoSalvo, setPedidoSalvo] = useState(null);
  const [linkWhatsapp, setLinkWhatsapp] = useState("");

  const itens = carrinho.map(detalharItem).filter(Boolean);
  const total = itens.reduce((soma, item) => soma + item.subtotal, 0);

  // TEMPORÁRIO: apagar quando o cardápio do Wallace preencher o carrinho
  function adicionarItemTeste() {
    const produtos = listar(COLECOES.PRODUTOS);
    const produto =
      produtos.find((p) => p.unidadeId === unidadeId) ?? produtos[0];

    const creme = listar(COLECOES.OPCOES)
      .filter(
        (o) => o.unidadeId === produto.unidadeId && o.grupoId === "cremes",
      )
      .slice(0, 1);

    const novo = {
      idItem: gerarId(),
      produtoId: produto.id,
      tamanhoId: produto.tamanhos[0].id,
      escolhas: {
        cremes: creme.map((o) => o.id),
        acompanhamentos: [],
        frutas: [],
        coberturas: [],
      },
      quantidade: 1,
      observacao: "",
    };

    const novoCarrinho = [...carrinho, novo];
    salvarCarrinho(novoCarrinho);
    setCarrinho(novoCarrinho);
  }

  // Roda a cada tecla no CEP. Com 8 números, consulta o ViaCEP
  async function aoDigitarCep(evento) {
    const valor = evento.target.value;
    setCep(valor);
    setAvisoCep("");

    const numeros = valor.replace(/\D/g, "");
    if (numeros.length !== 8) return;

    setBuscandoCep(true);
    const endereco = await buscarEnderecoPorCep(numeros);
    setBuscandoCep(false);

    if (endereco) {
      setRua(endereco.rua);
      setBairro(endereco.bairro);
    } else {
      setAvisoCep("Não achamos esse CEP. Preencha o endereço abaixo.");
    }
  }

  function validar() {
    const novosErros = {};
    const whatsappNumeros = whatsapp.replace(/\D/g, "");
    const cepNumeros = cep.replace(/\D/g, "");

    if (nome.trim() === "") {
      novosErros.nome = "Digite seu nome";
    }
    if (whatsappNumeros.length < 10 || whatsappNumeros.length > 11) {
      novosErros.whatsapp = "Digite o DDD e o número";
    }
    if (cepNumeros.length !== 8) {
      novosErros.cep = "O CEP tem 8 números";
    }
    if (rua.trim() === "") {
      novosErros.rua = "Digite a rua";
    }
    if (numero.trim() === "") {
      novosErros.numero = "Digite o número (ou S/N)";
    }
    if (bairro.trim() === "") {
      novosErros.bairro = "Digite o bairro";
    }
    if (itens.length === 0) {
      novosErros.carrinho = "Adicione pelo menos um item ao carrinho";
    }

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  function abrirWhatsapp(link) {
    window.open(link, "_blank");
  }

  function enviar(evento) {
    evento.preventDefault();
    if (!validar()) return;

    // "Foto" do pedido: guarda nomes e preços da hora da compra
    const pedido = salvarItem(COLECOES.PEDIDOS, {
      unidadeId,
      cliente: {
        nome: nome.trim(),
        whatsapp: whatsapp.replace(/\D/g, ""),
        cep: cep.replace(/\D/g, ""),
        rua: rua.trim(),
        numero: numero.trim(),
        bairro: bairro.trim(),
        complemento: complemento.trim(),
      },
      itens: itens.map((item) => ({
        nomeProduto: item.nomeProduto,
        nomeTamanho: item.nomeTamanho,
        escolhas: item.escolhas,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
      })),
      total,
      status: STATUS_PEDIDO.NOVO,
      criadoEm: new Date().toISOString(),
    });

    // Monta a mensagem e o link do WhatsApp da unidade
    const unidade = buscarPorId(COLECOES.UNIDADES, unidadeId);
    const link = montarLinkWhatsapp(unidade.whatsapp, montarMensagem(pedido));

    limparCarrinho();
    setCarrinho([]);
    setPedidoSalvo(pedido);
    setLinkWhatsapp(link);
    abrirWhatsapp(link);
  }

  if (pedidoSalvo) {
    return (
      <main className={styles.pagina}>
        <section className={styles.cartao}>
          <h1 className={styles.titulo}>Pedido salvo!</h1>
          <p className={styles.subtitulo}>Número: {pedidoSalvo.id}</p>
          <p className={styles.subtitulo}>
            Total: {formatarPreco(pedidoSalvo.total)}
          </p>
          <p className={styles.subtitulo}>
            Seu pedido só chega na loja depois que você enviar a mensagem pelo
            WhatsApp.
          </p>
          <Button fullWidth onClick={() => abrirWhatsapp(linkWhatsapp)}>
            Enviar pelo WhatsApp
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.pagina}>
      <form className={styles.cartao} onSubmit={enviar} noValidate>
        <h1 className={styles.titulo}>Finalizar pedido</h1>
        <p className={styles.subtitulo}>Conta pra gente quem você é</p>

        <Input
          id="nome"
          label="Nome"
          placeholder="Seu nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          error={erros.nome}
        />
        <Input
          id="whatsapp"
          label="WhatsApp"
          placeholder="(11) 91234-5678"
          inputMode="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          error={erros.whatsapp}
        />

        <Input
          id="cep"
          label="CEP"
          placeholder="00000-000"
          inputMode="numeric"
          value={cep}
          onChange={aoDigitarCep}
          error={erros.cep}
        />
        {buscandoCep && <p className={styles.avisoCep}>Buscando endereço...</p>}
        {avisoCep && <p className={styles.avisoCep}>{avisoCep}</p>}

        <Input
          id="rua"
          label="Rua"
          placeholder="Nome da rua"
          value={rua}
          onChange={(e) => setRua(e.target.value)}
          error={erros.rua}
        />
        <div className={styles.linha}>
          <Input
            id="numero"
            label="Número"
            placeholder="123"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            error={erros.numero}
          />
          <Input
            id="complemento"
            label="Complemento"
            placeholder="Apto, bloco (opcional)"
            value={complemento}
            onChange={(e) => setComplemento(e.target.value)}
          />
        </div>
        <Input
          id="bairro"
          label="Bairro"
          placeholder="Bairro"
          value={bairro}
          onChange={(e) => setBairro(e.target.value)}
          error={erros.bairro}
        />

        <section className={styles.resumo}>
          <h2 className={styles.resumoTitulo}>Seu pedido</h2>

          {itens.length === 0 && (
            <p className={styles.vazio}>Seu carrinho está vazio.</p>
          )}

          {itens.map((item) => (
            <div key={item.idItem} className={styles.item}>
              <div>
                <strong>
                  {item.quantidade}x {item.nomeProduto} {item.nomeTamanho}
                </strong>
                {item.escolhas.length > 0 && (
                  <p className={styles.escolhas}>{item.escolhas.join(", ")}</p>
                )}
              </div>
              <span>{formatarPreco(item.subtotal)}</span>
            </div>
          ))}

          <div className={styles.total}>
            <span>Total</span>
            <strong>{formatarPreco(total)}</strong>
          </div>

          {erros.carrinho && (
            <span className={styles.erroCarrinho}>{erros.carrinho}</span>
          )}
        </section>

        <Button
          type="button"
          variant="secondary"
          fullWidth
          onClick={adicionarItemTeste}
        >
          [TESTE] Adicionar item de mentira
        </Button>

        <Button type="submit" fullWidth>
          Continuar
        </Button>
      </form>
    </main>
  );
}
