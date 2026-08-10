# MyHub 데이터 스키마 정의서

## 필드 구성

| 키 | 필드 구성 |
|---|---|
| `profile` | `photo`, `name{ko,en}`, `degree{}`, `badges[]{}`, `birthDate`, `address{}`, `militaryService{}`, `email`, `mobile`, `affiliation{}`, `social[]{type,label,url}` |
| `intro` | `{ko,en}` (단일 문단) |
| `education[]` | `degree{}`, `school{}`, `major{}`, `year`, `gpa` |
| `career[]` | `start`, `end`, `org{}`, `description{}` |
| `projects[]` | `category{}`, `year`, `start`, `end`, `agency{}`, `name{}`, `role{}` |
| `publications[]` | `type{}`, `title`, `venue`, `year` |
| `awards[]` | `name{}`, `org{}`, `year` |
| `skills` | `tech[]{category{},items[]}`, `languages[]{name{},level{}}` |

## ERD

```mermaid
erDiagram
    RESUME ||--|| PROFILE : profile
    RESUME ||--|| INTRO : intro
    RESUME ||--o{ EDUCATION : education
    RESUME ||--o{ CAREER : career
    RESUME ||--o{ PROJECT : projects
    RESUME ||--o{ PUBLICATION : publications
    RESUME ||--o{ AWARD : awards
    RESUME ||--|| SKILLS : skills

    PROFILE ||--o{ BADGE : badges
    PROFILE ||--o{ SOCIAL_LINK : social

    SKILLS ||--o{ SKILL_GROUP : tech
    SKILLS ||--o{ LANGUAGE_SKILL : languages

    PROFILE {
        string photo
        LocalizedText name
        LocalizedText degree
        date birthDate
        LocalizedText address
        LocalizedText militaryService
        string email
        string mobile
        LocalizedText affiliation
    }

    INTRO {
        LocalizedText text
    }

    BADGE {
        LocalizedText label
    }

    SOCIAL_LINK {
        string type
        string label
        string url
    }

    EDUCATION {
        LocalizedText degree
        LocalizedText school
        LocalizedText major
        string year
        string gpa
    }

    CAREER {
        yearMonth start
        yearMonth end
        LocalizedText org
        LocalizedText description
    }

    PROJECT {
        LocalizedText category
        string year
        yearMonth start
        yearMonth end
        LocalizedText agency
        LocalizedText name
        LocalizedText role
    }

    PUBLICATION {
        LocalizedText type
        string title
        string venue
        string year
    }

    AWARD {
        LocalizedText name
        LocalizedText org
        string year
    }

    SKILLS {
    }

    SKILL_GROUP {
        LocalizedText category
        stringArray items
    }

    LANGUAGE_SKILL {
        LocalizedText name
        LocalizedText level
    }
```
