import json
import pickle

oil = "oil"

recipe_book = {
    'Pancakes': {
        'ingredients': ['flour', 'milk', 'egg', 'sugar', 'baking powder', oil],
        'steps': [
            'Mix all ingredients together.',
            'Heat a pan with a little oil.',
            'Pour the mixture into the pan.',
            'Cook until bubbles form, then flip and cook the other side.'
        ]
    },
    'Spaghetti': {
        'ingredients': ['spaghetti', 'tomato sauce', 'garlic', 'olive ' + oil],
        'steps': [
            'Boil water and cook spaghetti.',
            'Heat oil and sauté garlic.',
            'Add tomato sauce and simmer.',
            'Mix spaghetti with the sauce and serve.'
        ]
    }
}

print(recipe_book)

with open("recipe_book.pkl", "wb") as file:
    pickle.dump(recipe_book, file)

with open("recipe_book.pkl", "rb") as file:
    loaded_recipe = pickle.load(file)

print(loaded_recipe)

with open("recipe_book.json", "w") as file:
    json.dump(recipe_book, file)

with open("recipe_book.json", "r") as file:
    loaded_recipe = json.load(file)

print(loaded_recipe)