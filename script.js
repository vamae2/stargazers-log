const statusMessage = document.querySelector("#status");
const repositoryList = document.querySelector("#repository-list");

function isValidRepository(repository) {
  if (typeof repository !== "object" || repository === null) {
    return false;
  }

  const { repository: name, description, url, starred_at: starredAt } = repository;
  if (
    [name, description, url, starredAt].some(
      (value) => typeof value !== "string" || value.trim() === "",
    )
  ) {
    return false;
  }

  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

async function loadRepositories() {
  try {
    const response = await fetch("events.json");
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const repositories = await response.json();
    if (
      !Array.isArray(repositories) ||
      !repositories.every(isValidRepository)
    ) {
      throw new Error("Repository data must be a list of valid entries.");
    }

    const fragment = document.createDocumentFragment();
    for (const repository of repositories) {
      const item = document.createElement("li");
      item.className = "repository-card";

      const heading = document.createElement("h3");
      heading.className = "repository-name";
      const link = document.createElement("a");
      link.href = repository.url;
      link.textContent = repository.repository;
      heading.append(link);

      const description = document.createElement("p");
      description.className = "repository-description";
      description.textContent = repository.description;

      const metadata = document.createElement("p");
      metadata.className = "repository-meta";
      metadata.textContent = `Starred ${repository.starred_at}`;

      item.append(heading, description, metadata);
      fragment.append(item);
    }

    repositoryList.replaceChildren(fragment);
    statusMessage.textContent = repositories.length
      ? ""
      : "No starred repositories yet.";
  } catch (error) {
    console.error("Could not load starred repositories:", error);
    statusMessage.textContent =
      "Could not load repositories. Please try again later.";
  }
}

loadRepositories();
