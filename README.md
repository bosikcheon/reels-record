작성일: 2026년 12월 19일

# 릴스 게시 기록 — Supabase 연결판

네이버 쇼핑 커넥트 릴스의 게시 날짜, 제목, 제품명, 카테고리, 릴스 링크, 구매 링크, 내용을 카드 리스트로 기록하는 바닐라 HTML5·CSS3·JavaScript 페이지입니다.

화면 순서는 행복천님이 정하신 대로입니다.

1. 새 기록 추가
2. 검색
3. 카테고리 분류

카테고리는 의류·신발·가방·잡화·전자제품·생활용품·주방용품·가구·인테리어·뷰티·화장품·식품·건강·스포츠·레저·출산·육아·반려동물·자동차용품·문구·사무·기타입니다. 카테고리를 누르면 그 분류의 기록만 보이고, 검색도 카테고리명으로 됩니다.

## Supabase 연결 순서

1. supabase.com에서 프로젝트를 만듭니다.
2. 왼쪽 **SQL Editor**를 열고 `supabase.sql` 전체를 붙여 넣은 뒤 **Run**을 누릅니다. 기록 표와 첫 바라클라바 기록이 만들어집니다.
3. **Authentication > Users > Add user**에서 기록장에 로그인할 이메일과 비밀번호를 만듭니다. 조회는 누구나 되지만, 추가·고치기·지우기는 로그인한 사람만 가능합니다.
4. **Project Settings > API**에서 **Project URL**과 **anon public**(또는 publishable) 키를 복사합니다.
5. `config.js`의 `SUPABASE_URL`과 `SUPABASE_ANON_KEY`에 그 두 값을 넣습니다.
6. 이 폴더의 파일을 GitHub 저장소에 올리고 **Settings > Pages**에서 배포합니다.

## 꼭 지킬 것

- `service_role` 또는 secret 키는 코드와 GitHub에 절대 넣지 마세요.
- anon public / publishable 키는 웹페이지에 넣으라고 만든 공개용 키입니다. 실제 쓰기 권한은 `supabase.sql`의 로그인 정책이 막아 줍니다.
- `config.js`를 비워 두면 미리보기로 열리고 기록은 그 브라우저에만 저장됩니다. Supabase 값을 넣으면 휴대폰과 PC에서 같은 기록을 봅니다.
