import { useState } from "react";
import Input from "../../components/atoms/Input/Input";
import Button from "../../components/atoms/Button/Button";
import styles from "./FinalizarPedido.module.css";

export default function FinalizarPedido() {
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [cep, setCep] = useState("");
  const [erros, setErros] = useState({});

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

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  function enviar(evento) {
    evento.preventDefault();
    if (!validar()) return;
    console.log("Dados ok:", { nome, whatsapp, cep });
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
          onChange={(e) => setCep(e.target.value)}
          error={erros.cep}
        />

        <Button type="submit" fullWidth>
          Continuar
        </Button>
      </form>
    </main>
  );
}
