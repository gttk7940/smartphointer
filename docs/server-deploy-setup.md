# シグナリングサーバ自動デプロイの初期設定

main に `server/` の変更がマージされると、GitHub Actions（`.github/workflows/deploy-server.yml`）がシグナリングサーバを Cloud Run へ自動でデプロイする。この手順書は、そのために Google Cloud と GitHub で一度だけ行う準備をまとめたものである。

## 仕組み

GitHub Actions は GitHub のサーバ上で動くため、Mac で `gcloud auth login` したアカウントを使えない。そこで「Workload Identity 連携」を使い、GitHub Actions に Google Cloud へ入るための身分証を渡す。

- **サービスアカウント**: プログラム用の Google Cloud アカウント。デプロイ係として使う
- **Workload Identity プール**: 外部（GitHub）から来た相手を受け付ける窓口
- **プロバイダ**: 窓口に置くルール。このリポジトリの main ブランチから来た相手だけを通す

GitHub Actions は実行のたびに GitHub から一時的な証明書を受け取り、窓口で確認を受けてから、短い時間だけデプロイ係のサービスアカウントとして動く。鍵ファイルを作らないので、鍵が漏れる心配がない。

## 前提

- Mac に `gcloud` CLI が入っていて、`gcloud auth login` 済みであること
- `smartphointer` プロジェクトのオーナー権限があること
- `npm run deploy` で一度はデプロイ済みであること（Cloud Run サービスがすでにある前提で手順を書いている）

## 手順

ターミナルで、上から順にコピーして実行する。途中でターミナルを閉じた場合は、手順 1 の変数設定からやり直す。

### 1. 変数を設定する

あとのコマンドで使う値をまとめて設定する。

```sh
PROJECT_ID=smartphointer
REGION=asia-northeast1
SERVICE=smartphointer-signaling
REPO=gttk7940/smartphointer
SA_NAME=github-deployer
SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
POOL_ID=github
PROVIDER_ID=smartphointer
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
# Cloud Run サービスが実行時に使うサービスアカウント（通常は Compute Engine のデフォルト）
RUNTIME_SA=$(gcloud run services describe "$SERVICE" --project="$PROJECT_ID" --region="$REGION" --format='value(spec.template.spec.serviceAccountName)')
echo "$PROJECT_NUMBER / $RUNTIME_SA"
```

最後の `echo` で、数字の列とメールアドレスが表示されることを確認する。どちらかが空なら、プロジェクト ID やログイン状態を見直す。

### 2. 必要な API を有効にする

身分証の受け渡しに使う API を有効にする。すでに有効なら何も起きない。

```sh
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
  --project="$PROJECT_ID"
```

### 3. デプロイ用のサービスアカウントを作る

```sh
gcloud iam service-accounts create "$SA_NAME" \
  --project="$PROJECT_ID" \
  --display-name="GitHub Actions deployer"
```

### 4. サービスアカウントにデプロイの権限を付ける

ソースコードから Cloud Run へデプロイするために[公式ドキュメント](https://docs.cloud.google.com/run/docs/deploying-source-code)が求める最小限の権限だけを付ける。

```sh
# ソースからのデプロイ（ビルドと Cloud Run の更新）
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/run.sourceDeveloper"

# プロジェクトの API を使う
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/serviceusage.serviceUsageConsumer"

# Cloud Run サービスが使うサービスアカウントとして動かす
gcloud iam service-accounts add-iam-policy-binding "$RUNTIME_SA" \
  --project="$PROJECT_ID" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/iam.serviceAccountUser"
```

サービスを誰でも使える状態にする権限（`roles/run.admin`）は付けない。サービスはすでに公開済みなので、ワークフローでは公開設定を変えずにデプロイする。

### 5. 窓口（プール）とルール（プロバイダ）を作る

```sh
gcloud iam workload-identity-pools create "$POOL_ID" \
  --project="$PROJECT_ID" \
  --location="global" \
  --display-name="GitHub Actions"

gcloud iam workload-identity-pools providers create-oidc "$PROVIDER_ID" \
  --project="$PROJECT_ID" \
  --location="global" \
  --workload-identity-pool="$POOL_ID" \
  --display-name="smartphointer repo" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref" \
  --attribute-condition="assertion.repository == '${REPO}' && assertion.ref == 'refs/heads/main'"
```

`--attribute-condition` がルールの本体である。リポジトリが `gttk7940/smartphointer` で、かつ main ブランチで動いている GitHub Actions だけを通す。ほかのリポジトリや、PR のブランチからは入れない。

### 6. 窓口を通った相手がサービスアカウントを使えるようにする

```sh
gcloud iam service-accounts add-iam-policy-binding "$SA_EMAIL" \
  --project="$PROJECT_ID" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL_ID}/attribute.repository/${REPO}"
```

### 7. GitHub のリポジトリ変数に登録する

ワークフローが読む 2 つの値を表示する。

```sh
echo "GCP_WORKLOAD_IDENTITY_PROVIDER = projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL_ID}/providers/${PROVIDER_ID}"
echo "GCP_SERVICE_ACCOUNT = ${SA_EMAIL}"
```

GitHub のリポジトリ画面で「Settings → Secrets and variables → Actions → Variables タブ → New repository variable」を開き、表示された 2 つを名前と値の組で登録する。秘密の値ではないので、Secrets ではなく Variables に入れる。既存の `VITE_SIGNALING_URL` と同じ場所である。

`gh` CLI を使う場合は次のコマンドでも登録できる。

```sh
gh variable set GCP_WORKLOAD_IDENTITY_PROVIDER --repo "$REPO" \
  --body "projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL_ID}/providers/${PROVIDER_ID}"
gh variable set GCP_SERVICE_ACCOUNT --repo "$REPO" --body "$SA_EMAIL"
```

### 8. 動作を確認する

GitHub の Actions タブで「Deploy signaling server to Cloud Run」を選び、「Run workflow」から main で手動実行する。成功すれば準備は完了である。

## うまくいかないとき

- **`Permission 'iam.serviceAccounts.getAccessToken' denied`**: 手順 6 が抜けているか、`REPO` の値が違う。IAM の設定は反映に数分かかることもあるので、少し待ってから再実行する
- **`The given credential is rejected by the attribute condition`**: main 以外のブランチから実行している。手動実行でも main を選ぶ
- **`PERMISSION_DENIED` でビルドやデプロイが失敗する**: 手順 4 の権限が抜けていないか確認する。Mac からの `npm run deploy` が成功していれば、ビルド側の権限は足りている
