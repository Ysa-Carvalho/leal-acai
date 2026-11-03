import { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { buscarPorId, listar, salvarCarrinho, getCarrinho, gerarId, COLECOES } from '../../services/storage';
import { formatarPreco } from '../../utils/carrinho';
import Button from '../../components/atoms/Button/Button';
import styles from './Produto.module.css';

export default function Produto() {
  const { id } = useParams();
  const { unidadeId } = useOutletContext();
  const navigate = useNavigate();

  const [produto, setProduto] = useState(null);
  const [opcoes, setOpcoes] = useState({ cremes: [], acompanhamentos: [], frutas: [], coberturas: [] });
  const [tamanhoSelecionado, setTamanhoSelecionado] = useState(null);
  const [escolhas, setEscolhas] = useState({ cremes: [], acompanhamentos: [], frutas: [], coberturas: [] });
  const [quantidade, setQuantidade] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load product and options
  useEffect(() => {
    async function carregar() {
      try {
        const prod = buscarPorId(COLECOES.PRODUTOS, id);
        if (!prod) throw new Error('Produto não encontrado');

        const todasOpcoes = listar(COLECOES.OPCOES).filter(o => o.unidadeId === prod.unidadeId && o.ativa);
        const opcoesAgrupadas = {
          cremes: todasOpcoes.filter(o => o.grupoId === 'cremes'),
          acompanhamentos: todasOpcoes.filter(o => o.grupoId === 'acompanhamentos'),
          frutas: todasOpcoes.filter(o => o.grupoId === 'frutas'),
          coberturas: todasOpcoes.filter(o => o.grupoId === 'coberturas'),
        };

        setProduto(prod);
        setOpcoes(opcoesAgrupadas);
        if (prod.tamanhos?.length) setTamanhoSelecionado(prod.tamanhos[0].id);
      } catch (err) {
        setError('Erro ao carregar produto');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, [id, unidadeId]);

  if (loading) return <div className={styles.loading}>Carregando...</div>;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!produto) return <div className={styles.error}>Produto não encontrado</div>;

  const tamanho = produto.tamanhos.find(t => t.id === tamanhoSelecionado);
  const limites = tamanho?.limites || { cremes: 1, acompanhamentos: 3, frutas: 2, coberturas: 1 };

  // Handlers
  const toggleEscolha = (grupo, opcaoId) => {
    const atuais = escolhas[grupo] || [];
    const limite = limites[grupo] || 0;
    const jaEscolhido = atuais.includes(opcaoId);

    if (jaEscolhido) {
      setEscolhas(prev => ({ ...prev, [grupo]: atuais.filter(id => id !== opcaoId) }));
    } else if (atuais.length < limite) {
      setEscolhas(prev => ({ ...prev, [grupo]: [...atuais, opcaoId] }));
    }
  };

  const podeAdicionar = (grupo) => {
    const atuais = escolhas[grupo] || [];
    const limite = limites[grupo] || 0;
    return atuais.length < limite;
  };

  const handleAddToCart = () => {
    if (!tamanho) return;

    const carrinho = getCarrinho();
    const novoItem = {
      idItem: gerarId(),
      produtoId: produto.id,
      tamanhoId: tamanho.id,
      escolhas: { ...escolhas },
      quantidade,
      observacao: '',
    };
    salvarCarrinho([...carrinho, novoItem]);
    navigate('/carrinho');
  };

  const totalEscolhido = (grupo) => `${escolhas[grupo]?.length || 0} / ${limites[grupo] || 0}`;

  return (
    <section className={styles.container}>
      {/* Imagem */}
      {produto.imagem && (
        <div className={styles.imagemWrapper}>
          <img src={produto.imagem} alt={produto.nome} className={styles.imagem} />
        </div>
      )}

      {/* Info */}
      <header className={styles.header}>
        <h1 className={styles.nome}>{produto.nome}</h1>
        {produto.descricao && <p className={styles.descricao}>{produto.descricao}</p>}
      </header>

      {/* Tamanhos */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Tamanho</legend>
        <div className={styles.tamanhosGrid} role="radiogroup" aria-label="Selecione o tamanho">
          {produto.tamanhos
            .filter(t => t.ativo !== false)
            .map(t => (
              <label key={t.id} className={`${styles.tamanhoOption} ${tamanhoSelecionado === t.id ? styles.selected : ''}`}>
                <input
                  type="radio"
                  name="tamanho"
                  value={t.id}
                  checked={tamanhoSelecionado === t.id}
                  onChange={() => setTamanhoSelecionado(t.id)}
                  className={styles.tamanhoRadio}
                />
                <div className={styles.tamanhoInfo}>
                  <span className={styles.tamanhoNome}>{t.nome}</span>
                  <span className={styles.tamanhoPreco}>{formatarPreco(t.preco)}</span>
                </div>
                <div className={styles.tamanhoLimites}>
                  Cremes: {t.limites.cremes} | Acomp: {t.limites.acompanhamentos} | Frutas: {t.limites.frutas} | Cobert: {t.limites.coberturas}
                </div>
              </label>
            ))}
        </div>
      </fieldset>

      {/* Opções por grupo */}
      {['cremes', 'acompanhamentos', 'frutas', 'coberturas'].map(grupo => {
        const ops = opcoes[grupo];
        if (!ops?.length) return null;
        const limite = limites[grupo] || 0;

        return (
          <fieldset key={grupo} className={styles.fieldset}>
            <legend className={styles.legend}>
              {grupo.charAt(0).toUpperCase() + grupo.slice(1)}
              <span className={styles.contador}>{totalEscolhido(grupo)}</span>
            </legend>
            <div className={styles.opcoesGrid} role="group" aria-label={`Escolha ${grupo}`}>
              {ops.map(opcao => {
                const selecionado = escolhas[grupo]?.includes(opcao.id);
                const desabilitado = !selecionado && !podeAdicionar(grupo);
                const precoExtra = opcao.precoAdicional > 0 ? ` (+${formatarPreco(opcao.precoAdicional)})` : '';

                return (
                  <label
                    key={opcao.id}
                    className={`${styles.opcaoOption} ${selecionado ? styles.selected : ''} ${desabilitado ? styles.disabled : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={selecionado}
                      onChange={() => toggleEscolha(grupo, opcao.id)}
                      disabled={desabilitado}
                      className={styles.opcaoCheckbox}
                    />
                    <span className={styles.opcaoNome}>{opcao.nome}{precoExtra}</span>
                  </label>
                );
              })}
            </div>
            {limite > 0 && (
              <p className={styles.limiteInfo}>
                Escolha até {limite} {grupo === 'frutas' ? 'frutas' : grupo === 'cremes' ? 'cremes' : grupo}
              </p>
            )}
          </fieldset>
        );
      })}

      {/* Quantidade + Botão */}
      <div className={styles.actions}>
        <div className={styles.quantidade}>
          <label className={styles.qtdLabel}>Quantidade</label>
          <div className={styles.qtdControls}>
            <Button variant="secondary" onClick={() => setQuantidade(q => Math.max(1, q - 1))} aria-label="Diminuir">−</Button>
            <span className={styles.qtdValue}>{quantidade}</span>
            <Button variant="secondary" onClick={() => setQuantidade(q => q + 1)} aria-label="Aumentar">+</Button>
          </div>
        </div>
        <Button
          className={styles.btnAdd}
          fullWidth
          onClick={handleAddToCart}
          disabled={!tamanho}
        >
          Adicionar ao carrinho — {formatarPreco((tamanho?.preco || 0) * quantidade)}
        </Button>
      </div>
    </section>
  );
}