import Key from "../i18nKey";
import type { Translation } from "../translation";

export const ja: Translation = {
	[Key.home]: "ホーム",
	[Key.about]: "について",
	[Key.archive]: "アーカイブ",
	[Key.archiveTime]: "時系列",
	[Key.archiveFilter]: "絞り込み",
	[Key.archiveExpandAll]: "すべて展開",
	[Key.archiveCollapseAll]: "すべて折りたたむ",
	[Key.siteStatsDaysAgo]: "{days} 日前",
	[Key.siteStatsUpdatedSentence]: "最終更新：{updated}",
	[Key.siteStatsWordsSentence]: "累計 {words} 文字を記録",
	[Key.mobileStatsTotalWords]: "総文字数",
	[Key.mobileStatsPostsDetail]:
		"カテゴリ {categories} · タグ {tags} · 全 {words} 字",
	[Key.mobileStatsWordsDetail]: "全 {posts} 記事 · 平均約 {avg} 字/記事",
	[Key.mobileStatsSourceDetail]: "データ提供: {source} · 開設からの累計",
	[Key.archiveStatsTotalPosts]: "全記事",
	[Key.archiveStatsMonthPosts]: "今月の記事",
	[Key.archiveStatsWritingSpan]: "執筆期間（日）",
	[Key.archiveStatsEvaluationAhead]:
		"今年の更新ペースは計画を上回っています。残り {remaining} 件を {months} か月で進めるには、月約 {pace} 件で余裕を持って達成できます。",
	[Key.archiveStatsEvaluationOnTrack]:
		"今年の更新ペースはほぼ計画通りです。残り {remaining} 件を、今後 {months} か月は月約 {pace} 件のペースで進めましょう。",
	[Key.archiveStatsEvaluationBehind]:
		"今年の更新ペースは現在計画を下回っています。残り {remaining} 件を達成するには、今後 {months} か月で月約 {pace} 件が必要です。",
	[Key.archiveStatsEvaluationComplete]:
		"今年の年間目標は達成済みです。今後は量よりも品質やシリーズの整理、長期的な蓄積に注力できます。",
	[Key.archiveStatsCategoryPosts]: "このカテゴリの記事",
	[Key.archiveStatsTagPosts]: "このタグの記事",
	[Key.archiveStatsProgress]: "年間進捗",
	[Key.archiveStatsUnavailable]: "--",
	[Key.archiveStatsGoal]: "年間目標",
	[Key.search]: "検索",
	[Key.searchNoResults]: "結果が見つかりません。",
	[Key.searchTypeSomething]: "検索キーワードを入力してください。",
	[Key.searchLoading]: "検索中...",
	[Key.all]: "すべて",

	[Key.tags]: "タグ",
	[Key.categories]: "カテゴリ",
	[Key.postList]: "ドキュメント",
	[Key.tableOfContents]: "目次",
	[Key.readingProgress]: "読書の進捗",
	[Key.tocEmpty]: "このページには目次がありません",
	[Key.tocAccordionAuto]: "自動折りたたみ",
	[Key.tocExpandAll]: "すべて展開",
	[Key.tocCollapseAll]: "すべて折りたたむ",
	[Key.tocMindMap]: "マインドマップ",
	[Key.tocMindMapZoomIn]: "拡大",
	[Key.tocMindMapZoomOut]: "縮小",
	[Key.tocMindMapReset]: "ズームをリセット",
	[Key.tocMindMapFullscreen]: "フルスクリーン",
	[Key.music]: "音楽",
	[Key.musicNoPlaying]: "再生中なし",
	[Key.musicLyrics]: "歌詞",
	[Key.musicVolume]: "音量",
	[Key.musicPlayMode]: "再生モードを切り替え",
	[Key.musicPrev]: "前の曲",
	[Key.musicNext]: "次の曲",
	[Key.musicPlaylist]: "プレイリスト",
	[Key.musicNoLyrics]: "歌詞なし",
	[Key.musicLoadingLyrics]: "歌詞を読み込み中...",
	[Key.musicFailedLyrics]: "歌詞の読み込みに失敗しました",
	[Key.musicNoSongs]: "曲なし",
	[Key.musicError]: "プレーヤーエラー",
	[Key.musicPlay]: "再生",
	[Key.musicPause]: "一時停止",
	[Key.musicProgress]: "再生の進捗",
	[Key.musicCover]: "カバー",
	[Key.musicNoCover]: "カバーなし",

	// お知らせ
	[Key.announcement]: "お知らせ",
	[Key.announcementClose]: "閉じる",

	[Key.friends]: "友達",
	[Key.friendsDescription]:
		"このサイトに登録された友人サイトや個人ブログを紹介します。気になるサイトを見つけ、相互リンクの申請方法や交流のきっかけを確認できます。",
	[Key.uncategorized]: "未分類",
	[Key.noTags]: "タグなし",

	[Key.wordCount]: "語",
	[Key.wordsCount]: "語",
	[Key.minuteCount]: "分",
	[Key.minutesCount]: "分",
	[Key.postCount]: "投稿",
	[Key.postsCount]: "投稿",
	[Key.articles]: "記事",

	[Key.more]: "もっと",
	[Key.collapse]: "折りたたむ",

	[Key.author]: "著者",
	[Key.publishedAt]: "公開日",
	[Key.license]: "ライセンス",
	[Key.bangumi]: "バングミ",

	// バングミフィルターと状態文本
	[Key.bangumiPage]: "ページ",

	// バングミカテゴリ

	// バングミデータ更新

	// ページネーション
	[Key.paginationPrev]: "前へ",
	[Key.paginationNext]: "次へ",
	[Key.prevPost]: "前の記事",
	[Key.nextPost]: "次の記事",
	[Key.paginationPage]: "",
	[Key.paginationOf]: "ページ、全",
	[Key.paginationStatus]: "{current} / {total} ページ",

	// 404ページ
	[Key.notFound]: "404",
	[Key.notFoundTitle]: "ページが見つかりません",
	[Key.notFoundDescription]:
		"申し訳ありませんが、アクセスしたページは存在しないか、移動されています。",
	[Key.backToHome]: "ホームに戻る",

	// RSSページ
	[Key.rss]: "RSSフィード",
	[Key.rssDescription]:
		"このサイトのRSSフィードを購読すると、最新記事を普段使うリーダーで受け取れます。サイトを毎回訪れずに更新をまとめて確認できます。",
	[Key.rssLink]: "RSSリンク",
	[Key.rssCopyToReader]: "RSSリンクをリーダーにコピー",
	[Key.rssCopyLink]: "リンクをコピー",
	[Key.rssLatestPosts]: "最新の投稿",
	[Key.rssWhatIsRSS]: "RSSとは？",
	[Key.rssWhatIsRSSDescription]:
		"RSS（Really Simple Syndication）は、頻繁に更新されるコンテンツを公開するための標準形式です。RSSを使用すると：",
	[Key.rssBenefit1]:
		"手動で訪問することなく、最新のウェブサイトコンテンツを及时に取得",
	[Key.rssBenefit2]: "1か所で複数のウェブサイトの購読を管理",
	[Key.rssBenefit3]: "重要な更新や記事を見逃すことを回避",
	[Key.rssBenefit4]: "広告なしのクリーンな読書体験を楽しむ",
	[Key.rssHowToUse]:
		"Feedly、Inoreaderまたは他のRSSリーダーを使用してこのサイトを購読することを推奨します。",
	[Key.rssCopied]: "RSSリンクがクリップボードにコピーされました！",
	[Key.rssCopyFailed]: "コピーに失敗しました。手動でリンクをコピーしてください",

	// 最終更新時間カード
	[Key.lastModifiedPrefix]: "最終更新日：",
	[Key.lastModifiedOutdated]: "一部の内容が古くなっている可能性があります",
	[Key.lastModifiedDaysAgo]: "{days}日前",
	[Key.year]: "年",
	[Key.month]: "月",
	[Key.day]: "日",
	[Key.hour]: "時",
	[Key.minute]: "分",
	[Key.second]: "秒",

	// ページビュー統計
	[Key.pageViews]: "閲覧数",
	[Key.pageViewsLoading]: "読み込み中...",

	// ピン留め
	[Key.pinned]: "ピン留め",

	// 関連記事
	[Key.relatedPosts]: "関連記事",

	// 暗号化

	// 投稿リストレイアウト

	// スポンサーページ
	[Key.sponsor]: "スポンサー",
	[Key.sponsorTitle]: "スポンサー",
	[Key.sponsorDescription]:
		"スポンサーの方法と支援者一覧を掲載しています。いただいたご支援は、サイトの運営、コンテンツ制作、継続的な更新に活用されます。",
	[Key.sponsorList]: "スポンサー一覧",
	[Key.sponsorTotal]: "スポンサー合計",
	[Key.sponsorEmpty]: "スポンサーの記録はまだありません",
	[Key.scanToSponsor]: "スキャンしてスポンサー",

	// サイト統計
	[Key.siteStats]: "サイト統計",
	[Key.siteStatsPostCount]: "記事",
	[Key.siteStatsCategoryCount]: "カテゴリー",
	[Key.siteStatsTagCount]: "タグ",
	[Key.siteStatsVisitors]: "訪問者",
	[Key.siteStatsSource]: "ソース",
	[Key.footerRunningDays]: "運用 {days} 日",
	[Key.footerRunningTime]:
		"運用 {days} 日 {hours} 時間 {minutes} 分 {seconds} 秒",
	[Key.footerLastUpdate]: "最終更新は {days} 日前",
	[Key.today]: "今日",

	[Key.shareArticle]: "共有",
	[Key.shareCopyFailed]:
		"コピーできませんでした。リンクを手動でコピーしてください。",
	[Key.scanToShare]: "QRコードで共有",
	[Key.shareQQ]: "QQ",
	[Key.shareEmail]: "メール",
	[Key.shareFeishu]: "Feishu",
	[Key.shareX]: "X",
	[Key.shareWhatsApp]: "WhatsApp",
	[Key.copied]: "コピーしました",
	[Key.copyLink]: "リンクをコピー",
	[Key.shareToQQ]: "QQ で共有",
	[Key.shareByEmail]: "メールで共有",
	[Key.shareToFeishu]: "Feishu で共有",
	[Key.shareToX]: "X で共有",
	[Key.shareToWhatsApp]: "WhatsApp で共有",
	[Key.plainTextVersion]: "テキスト版",

	// コードブロック折りたたみ設定

	// ギャラリーページ
	[Key.anime]: "アニメ",
	[Key.animeDescription]:
		"Bangumi のコレクションから作った視聴記録。ポスターとタイトルだけ。",
	[Key.animeMotto]: "一話、一コマのフィルム。",
	[Key.animeAll]: "すべて",
	[Key.animeWish]: "見たい",
	[Key.animeWatched]: "見た",
	[Key.animeWatching]: "視聴中",
	[Key.animeOnHold]: "中断",
	[Key.animeDropped]: "中止",
	[Key.animeEmptyAll]: "放課後の教室みたいに、まだ何もない。",
	[Key.animeEmptyWish]: "穴だけ掘って、空いた週末を待っている。",
	[Key.animeEmptyWatched]: "思い出に残る一本は、まだない。",
	[Key.animeEmptyWatching]: "画面はまっ暗。次の一本はまだ始まらない。",
	[Key.animeEmptyOnHold]: "気分が戻るまで、ここに置いておく。",
	[Key.animeEmptyDropped]: "三話でお別れする作品もある。",
	[Key.animeViewOnBangumi]: "Bangumi で見る",
	[Key.gallery]: "ギャラリー",
	[Key.galleryDescription]:
		"サイトに収録したアルバムを閲覧し、テーマごとに写真や作品を探せます。残しておきたい瞬間や創作の記録をお楽しみください。",
	[Key.galleryPhotos]: "枚の写真",
	[Key.galleryNoAlbums]: "アルバムがありません",
	[Key.galleryBackToAlbums]: "アルバム一覧に戻る",

	// 收藏APIページ
	[Key.collections]: "コレクション",
	[Key.collectionsDescription]:
		"サイトで整理した便利なツール、公開API、リソースリンクをまとめて閲覧できます。カテゴリから目的に合うサービスをすばやく探せます。",
	[Key.collectionsEmpty]: "収集したAPIはまだありません",

	// 統計ページ
	[Key.stats]: "統計",

	// パスワード保護
	[Key.passwordProtected]: "パスワード保護",
	[Key.passwordProtectedDesc]:
		"この記事はパスワードで保護されています。内容を表示するにはパスワードを入力してください。",
	[Key.passwordHint]: "ヒント",
	[Key.passwordPlaceholder]: "パスワードを入力",
	[Key.passwordSubmit]: "ロック解除",
	[Key.passwordError]: "パスワードが間違っています。もう一度お試しください。",
	[Key.passwordProtectedRss]:
		"この記事は暗号化されています。ウェブサイトにアクセスしてご覧ください。",

	// 导航 Logo 资料卡
	[Key.profileMonthWeek]: "{month}第{week}週",
	[Key.profilePostCount]: "{count}件",
	[Key.otherSites]: "その他サイト",
	[Key.profileHeatmap]: "投稿ヒートマップ",
	[Key.qqGroup]: "QQグループ",
	[Key.navPosts]: "記事",
	[Key.navMy]: "その他",
	[Key.navMoments]: "モーメント",
	[Key.navCategories]: "カテゴリ",
	[Key.navLinks]: "リンク",
	// ===== 通用操作 =====
	[Key.close]: "閉じる",
	[Key.expand]: "展開",
	[Key.retry]: "再試行",
	[Key.cancel]: "キャンセル",
	[Key.save]: "保存",
	[Key.deleteLabel]: "削除",
	[Key.send]: "送信",
	[Key.login]: "ログイン",
	[Key.logout]: "ログアウト",
	[Key.gotIt]: "了解しました",
	[Key.viewDetails]: "詳細を見る",
	[Key.backToTop]: "トップへ戻る",
	[Key.top]: "トップ",
	[Key.menu]: "メニュー",
	[Key.theme]: "テーマ",
	[Key.tools]: "ツール",
	[Key.breadcrumb]: "パンくずリスト",
	[Key.copyPrefix]: "コピー",
	[Key.copyTemplate]: "テンプレートをコピー",
	[Key.copyNotice]: "コピーしました。転載の際は本文のURLを明記してください",

	// ===== 悬浮坞 / 导航 / 主题 =====
	[Key.switchToDark]: "ダークモードに切替",
	[Key.switchToLight]: "ライトモードに切替",
	[Key.toggleDock]: "ドック切替",
	[Key.announcementTicker]: "お知らせティッカー",
	[Key.viewAnnouncement]: "お知らせを見る",

	// ===== 搜索弹窗 =====
	[Key.searchArticles]: "記事を検索",
	[Key.searchPlaceholder1]: "記事・タグ・カテゴリを検索...",
	[Key.searchPlaceholder2]: "キーワードを入力して検索",
	[Key.searchPlaceholder3]: "「Astro」や「Svelte」を試してみて",
	[Key.searchPlaceholder4]: "ESCで検索パネルを閉じる",
	[Key.searchViewAllPrefix]: "すべて見る",
	[Key.searchViewAllSuffix]: "件の結果 →",
	[Key.searchHintClose]: "ESC 閉じる",
	[Key.searchHintSearch]: "ENTER 検索",
	[Key.searchHintToggle]: "Ctrl+K 切替",
	// ===== 首页 Hero =====
	[Key.techBlogSuffix]: "の技術ブログ",

	// ===== 首页数据层 =====
	[Key.siteData]: "サイトデータ",
	[Key.mapGuide]: "マップガイド",
	[Key.siteVisits]: "サイトアクセス",
	[Key.visitsLoading]: "訪問者と閲覧統計を読み込み中",
	[Key.visitTrajectory]: "アクセス履歴",
	[Key.articleArchive]: "記事アーカイブ",
	[Key.contentIndex]: "コンテンツインデックス",
	[Key.pinnedPosts]: "ピン留め記事",
	[Key.latestUpdates]: "最新の更新",
	[Key.switchPinnedPost]: "次のピン留め記事へ切替",
	[Key.openPost]: "現在の記事を開く",
	[Key.viewPinnedPostPrefix]: "ピン留め記事を見る：",
	[Key.viewLatestPostPrefix]: "最新記事を見る：",
	[Key.continueReadingFallback]: "この記事を開いて読み続けましょう。",
	[Key.noPinnedContent]: "ピン留めコンテンツはありません",
	[Key.noPosts]: "記事はまだありません",
	[Key.categoryIndex]: "カテゴリインデックス",
	[Key.viewAll]: "すべて見る",
	[Key.categoryUnit]: "個のカテゴリ",
	[Key.tagIndex]: "タグインデックス",
	[Key.tagUnit]: "個のタグ",
	[Key.browseAllTags]: "すべてのタグ",
	[Key.tagIndexDescription]:
		"タグから当サイトの記事を一覧できます。タグは全 {count} 個。記事数の多い順に並んでおり、タグを選ぶとそのテーマの記事をすべて表示します。",
	[Key.tagPageDescription]:
		"「{tag}」タグの記事一覧です。全 {count} 件。公開日の新しい順に並んでおり、関連テーマの実践記録とまとめを収録しています。",
	[Key.categoryPageDescription]:
		"「{category}」カテゴリの記事一覧です。全 {count} 件。公開日の新しい順に並んでおり、このカテゴリの実践記録とまとめを収録しています。",
	[Key.relatedTags]: "関連タグ",
	[Key.subscribeContact]: "購読と連絡",
	[Key.contactMethods]: "主な連絡先",
	[Key.viewsLabel]: "閲覧数",
	[Key.viewsBrowseLabel]: "閲覧",

	// ===== 页脚 =====
	[Key.privacyPolicy]: "プライバシーポリシー",
	[Key.userAgreement]: "利用規約",
	[Key.policeBeianAlt]: "公安備案",

	// ===== 文章列表页 =====
	[Key.publishDatePrefix]: "公開日：",
	[Key.viewPostPrefix]: "記事を見る：",
	[Key.encryptedPost]: "暗号化された記事",
	[Key.totalPostsPrefix]: "計",
	[Key.sortPosts]: "記事の並び替え",
	[Key.sortLatest]: "最新",
	[Key.sortOldest]: "最古",
	[Key.sortPopular]: "人気",
	[Key.sortByPrefix]: "現在",
	[Key.sortBySuffix]: "順",
	[Key.regularPosts]: "通常の記事",
	[Key.noRegularPosts]: "通常の記事はありません",
	[Key.noPostsHint]: "新しいコンテンツがここに表示されます。",
	[Key.paginationNav]: "記事ページネーション",

	// ===== 相对时间 =====

	// ===== 友链 =====
	[Key.friendSiteInfo]: "当サイトの情報",
	[Key.siteNameLabel]: "サイト名",
	[Key.siteDescLabel]: "サイト説明",
	[Key.siteUrlLabel]: "サイトURL",
	[Key.siteAvatarLabel]: "アバターURL",
	[Key.applyProcess]: "申請の流れ",
	[Key.applyStep1Title]: "当サイトのリンクを追加",
	[Key.applyStep1Desc]:
		"まずあなたのサイトのリンクページに当サイトの情報を追加してください。上の各項目をコピーできます",
	[Key.applyStep2Title]: "コメント欄で申請",
	[Key.applyStep2Desc]:
		"下のテンプレートをコピーして編集し、このページのコメント欄に投稿してください",
	[Key.applyStep3Title]: "審査をお待ちください",
	[Key.applyStep3Desc]: "情報確認後、できるだけ早くリンクを追加します",
	[Key.friendNotesTitle]: "注意事項",
	[Key.friendSelfApply]: "セルフ申請（推奨）",
	[Key.goToComments]: "コメント欄へ",
	[Key.friendListAria]: "リンク一覧",
	[Key.friendFilterAria]: "リンクタイプ絞り込み",
	[Key.applyFriendLink]: "リンクを申請",
	[Key.avatarSuffix]: "のアバター",
	[Key.friendEmptyTitle]: "このカテゴリにはリンクがありません",
	[Key.friendEmptyHint]: "他のブログタイプを選んでください",

	// ===== 音乐可视化 =====
	[Key.playModeList]: "リストループ",
	[Key.playModeSingle]: "一曲ループ",
	[Key.playModeShuffle]: "シャッフル",
	[Key.currentTrack]: "現在の曲",
	[Key.musicPlayerLabel]: "音楽プレイヤー",
	[Key.viewPlaylist]: "プレイリストを見る",
	[Key.playbackControls]: "再生コントロール",
	[Key.playlistSwitch]: "プレイリスト切替",
	[Key.backToPlayer]: "プレイヤーに戻る",
	[Key.currentPlaylist]: "現在のプレイリスト",
	[Key.playlistLoading]: "プレイリスト読み込み中",
	[Key.musicVisualizer]: "音楽ビジュアライザー",
	[Key.musicVisualizer3D]: "3Dビジュアライザー",
	[Key.musicVisualizerDescription]:
		"再生中の音楽を立体的な地形と動きで表現する没入型ビジュアライザーです。音に合わせた視覚効果とともに音楽を楽しめます。",

	// ===== 弹窗 / 杂项 =====
	[Key.pageLoading]: "ページ読み込み中",
	[Key.pageLoadingAnimation]: "読み込みアニメーション",
	[Key.categoryFolderMeta]: "{posts} 記事 · {tags} タグ",
	[Key.iconNotFound]: "アイコンが見つかりません：{icon}",
	[Key.aboutSitePrefix]: "このサイトについて：",

	// ===== 页面级描述 =====
	[Key.archiveDescription]:
		"公開日時順にすべての記事を閲覧し、カテゴリ、タグ、絞り込みで必要なテーマを探せます。これまでの執筆記録も振り返れます。",
	[Key.tagGraphPageTitle]: "タググラフ",
	[Key.tagGraphPageDescription]:
		"カテゴリ、タグ、関係グラフからこのサイトの記事をたどり、関心のあるテーマと関連する記事をすばやく見つけられます。",
	[Key.categoryExplorerTitle]: "カテゴリとタグ",
	[Key.categoryExplorerViewPosts]: "記事を見る",
	[Key.categoryExplorerAria]: "カテゴリとタグのブラウザ",
	[Key.listDescription]:
		"公開日の新しい順にカード形式でブログの全記事を閲覧できます。ページ送りで過去の記事にも直接アクセスでき、読みたい記事をすばやく見つけられます。",
	[Key.noDescriptionFallback]: "概要がありません。クリックして全文を読む。",
	[Key.searchDescription]:
		"サイト内検索で公開済みの記事と関連内容を探せます。キーワードからテーマ、タイトル、本文中の情報をすばやく見つけられます。",
	[Key.aboutDescription]:
		"当サイトの管理人 Rana の紹介です。要楽奈を推している二次元好きで、アニメやライブを追いかけながら、ブログをいじった記録をたまに書いています。",
	[Key.albumPrefix]: "アルバム：",
	[Key.sponsorChooseMethod]: "お好みの支払い方法を選択してください",
	[Key.sponsorNotAvailable]: "現在未対応",
	[Key.postAiSummaryLabel]: "AI 要約",
	[Key.postCoverLabel]: "カバー画像",
	[Key.coverImageAltSuffix]: "のカバー画像",

	[Key.tagGraphAccessible]:
		"タグ関係グラフ、タグ {tags} 個・関連 {links} 件。方向キーでタグを選択し、Enter で開きます。",
	[Key.tagGraphEmpty]: "タグ関係はまだありません",
	[Key.tagGraphPreparing]: "グラフを準備中…",
	[Key.tagGraphFailed]: "グラフの読み込みに失敗しました",
	[Key.kgDetailTitle]: "ノード詳細",
	[Key.kgSectionsCount]: "{count} セクション",
	[Key.kgPanelTitle]: "グラフ設定",
	[Key.kgSectionFilters]: "フィルター",
	[Key.kgSectionGroups]: "カテゴリ選択",
	[Key.kgTierCategory]: "カテゴリ",
	[Key.kgTierTag]: "タグ",
	[Key.kgTierPost]: "記事",
	[Key.kgTierHeading]: "見出し",
	[Key.kgSearch]: "ノードを検索…",
	[Key.kgMinPosts]: "最小記事数",
	[Key.kgShowCooccurrence]: "タグ共起リンク",
	[Key.kgParticles]: "流動パーティクル",
	[Key.kgPlay]: "再生",
	[Key.kgPause]: "一時停止",
	[Key.kgResetView]: "ビューをリセット",
	[Key.kgLayoutMindmap]: "マインドマップ表示に切替",
	[Key.kgLayoutForce]: "フォースレイアウトに切替",
	[Key.postNavBack]: "前のページへ",
	[Key.postNavCategory]: "カテゴリを切替",
	[Key.archiveMotto]:
		"時は振り返らない。それでも歩いた道は、すべてここに残している。",
	[Key.collectionsMotto]:
		"よい道具は騒がない。ただ、やりたいことへ少しだけ近づけてくれる。",
	[Key.aboutMotto]:
		"私が誰なのかは、書き残したものがゆっくり答えてくれるのだろう。",
	[Key.friendsMotto]:
		"灯と灯のあいだには夜がある。だからこそ、互いを見つけられる。",
	[Key.sponsorMotto]:
		"情熱は見返りを求めない。けれど見られた情熱は、遠くまで行ける。",
	[Key.galleryMotto]: "シャッターが落ちた瞬間、時間ははじめて形を持つ。",
	[Key.rssMotto]:
		"潮を追いかけなくていい。向こうから流れてくるのを待てばいい。",
	[Key.postsMotto]:
		"書き留めるのは、かつて考えたことが風に散ってしまわないように。",
	[Key.searchMotto]: "すべての答えは、問いかけ方のなかに隠れている。",
	[Key.kgStats]: "{visible} / {total} ノード · {links} リンク",
	[Key.kgRelations]: "{count} 件の関連",
	[Key.kgLoaded]: "ナレッジグラフを読み込みました",
	[Key.switchPinnedAria]: "ピン留め記事を切替",
	[Key.switchLatestAria]: "最新記事を切替",
	[Key.openPostPrefix]: "記事を開く：",
	[Key.characterDialogue]: "キャラクターの会話",
	[Key.dialogueNext]: "次のセリフ",
	[Key.switchLanguage]: "言語を切り替え",
};
