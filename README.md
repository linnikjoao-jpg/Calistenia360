# Calistenia 360 — edição pessoal

Aplicativo pessoal de treino para Android, com tema escuro e detalhes verde-limão.

## Incluído
- Abre diretamente no painel, sem cadastro ou login.
- Perfil local.
- Calendário semanal e marcação de treinos concluídos.
- Planos de treino de exemplo e tela de execução.
- Contador de séries e cronômetro de descanso.
- Biblioteca com instruções, dicas e cuidados de execução.
- Registro de caminhadas e histórico.
- Armazenamento local com AsyncStorage.

## Privacidade e limites
Esta edição não usa Firebase, não cria contas e não sincroniza dados entre aparelhos. Os registros ficam no armazenamento local do aparelho. Desinstalar o app ou limpar os dados do aplicativo pode apagar essas informações; faça backup se precisar preservá-las.

As demonstrações atuais são instruções escritas, não vídeos ou animações. Conteúdo audiovisual real deverá ser adicionado separadamente. Os treinos são exemplos gerais; adapte-os ao seu condicionamento e procure orientação profissional se houver dor, lesão ou condição de saúde.

## Executar
1. Instale Node.js LTS.
2. Extraia o projeto.
3. Execute `npm install`.
4. Execute `npx expo start`.
5. Abra com Expo Go no Android para testar.

## Gerar APK
1. Instale a CLI: `npm install -g eas-cli`.
2. Entre na sua conta Expo: `eas login`.
3. Execute `eas build:configure`.
4. O arquivo `eas.json` já contém um perfil `preview` configurado para APK.
5. Execute `eas build -p android --profile preview`.

A geração do APK acontece no serviço de build do Expo e exige conta Expo e conexão à internet. O projeto-fonte ainda precisa ser compilado e testado num Android antes de considerar o app pronto para uso diário.
