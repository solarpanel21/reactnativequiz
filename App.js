import React, { useMemo, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, ButtonGroup } from "@rneui/themed";

const Stack = createNativeStackNavigator();

// Correct answers for sample questions:
// 1) multiple-choice: index 0
// 2) multiple-answer: indexes [0, 2]
// 3) true-false: index 1
const SAMPLE_QUESTIONS = [
  {
    prompt: "What year is it?",
    type: "multiple-choice",
    choices: ["2026", "1923", "2013", "2408"],
    correct: 0,
  },
  {
    prompt: "What two names were members of The Beatles",
    type: "multiple-answer",
    choices: ["John", "Alexander", "Ringo", "Carl"],
    correct: [0, 2],
  },
  {
    prompt: "T or F: The video game Half Life released in 1902",
    type: "true-false",
    choices: ["True", "False"],
    correct: 1,
  },
];

const normalizeAnswer = (answer) =>
  Array.isArray(answer) ? [...answer].sort((a, b) => a - b) : [answer];

const isAnswerCorrect = (question, selected) => {
  const selectedSet = normalizeAnswer(selected);
  const correctSet = normalizeAnswer(question.correct);
  if (selectedSet.length !== correctSet.length) return false;
  return selectedSet.every((v, i) => v === correctSet[i]);
};

export function Question({ navigation, route }) {
  const { data, index, answers = [] } = route.params;
  const question = data[index];
  const isMultiAnswer = question.type === "multiple-answer";
  const [selected, setSelected] = useState(isMultiAnswer ? [] : -1);

  const canContinue = isMultiAnswer ? selected.length > 0 : selected >= 0;

  const handleChoicePress = (value) => {
    if (isMultiAnswer) {
      setSelected(Array.isArray(value) ? value : []);
      return;
    }
    setSelected(value);
  };

  const handleNext = () => {
    const nextAnswers = [...answers];
    nextAnswers[index] = selected;
    const isLastQuestion = index === data.length - 1;

    if (isLastQuestion) {
      navigation.replace("Summary", { data, answers: nextAnswers });
      return;
    }

    navigation.replace("Question", {
      data,
      index: index + 1,
      answers: nextAnswers,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.progressText}>
          Question {index + 1} of {data.length}
        </Text>
        <Text style={styles.prompt}>{question.prompt}</Text>

        <ButtonGroup
          vertical
          testID="choices"
          buttons={question.choices}
          selectedIndex={isMultiAnswer ? undefined : selected}
          selectedIndexes={isMultiAnswer ? selected : undefined}
          selectMultiple={isMultiAnswer}
          onPress={handleChoicePress}
          containerStyle={styles.groupContainer}
        />

        <Button
          testID="next-question"
          title={index === data.length - 1 ? "View Summary" : "Next Question"}
          onPress={handleNext}
          disabled={!canContinue}
        />
      </View>
    </SafeAreaView>
  );
}

export function Summary({ route }) {
  const { data, answers = [] } = route.params;

  const total = useMemo(() => {
    return data.reduce((acc, question, i) => {
      return acc + (isAnswerCorrect(question, answers[i]) ? 1 : 0);
    }, 0);
  }, [answers, data]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text testID="total" style={styles.total}>
          Total Score: {total}/{data.length}
        </Text>

        {data.map((question, questionIndex) => {
          const selected = normalizeAnswer(answers[questionIndex] ?? []);
          const correct = normalizeAnswer(question.correct);
          const questionCorrect = isAnswerCorrect(question, answers[questionIndex]);

          return (
            <View key={`${question.prompt}-${questionIndex}`} style={styles.summaryCard}>
              <Text style={styles.prompt}>
                {questionIndex + 1}. {question.prompt}
              </Text>
              <Text style={questionCorrect ? styles.correctText : styles.incorrectText}>
                {questionCorrect ? "Correct (+1)" : "Incorrect (+0)"}
              </Text>

              {question.choices.map((choice, choiceIndex) => {
                const userSelected = selected.includes(choiceIndex);
                const isCorrectChoice = correct.includes(choiceIndex);

                const choiceStyle = userSelected
                  ? isCorrectChoice
                    ? styles.choiceChosenCorrect
                    : styles.choiceChosenIncorrect
                  : isCorrectChoice
                    ? styles.choiceCorrectHint
                    : styles.choiceDefault;

                return (
                  <Text key={`${choice}-${choiceIndex}`} style={choiceStyle}>
                    {choice}
                    {isCorrectChoice ? " (correct)" : ""}
                    {userSelected ? " (your choice)" : ""}
                  </Text>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          gestureEnabled: false,
          headerBackVisible: false,
        }}
      >
        <Stack.Screen
          name="Question"
          component={Question}
          initialParams={{ data: SAMPLE_QUESTIONS, index: 0, answers: [] }}
          options={{ title: "Quiz" }}
        />
        <Stack.Screen name="Summary" component={Summary} options={{ title: "Summary" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    padding: 16,
    gap: 12,
  },
  progressText: {
    fontSize: 16,
    color: "#555",
  },
  prompt: {
    fontSize: 20,
    fontWeight: "600",
  },
  groupContainer: {
    marginVertical: 8,
  },
  total: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },
  summaryCard: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    gap: 6,
  },
  correctText: {
    color: "#0a7f25",
    fontWeight: "700",
  },
  incorrectText: {
    color: "#b00020",
    fontWeight: "700",
  },
  choiceDefault: {
    fontSize: 16,
  },
  choiceCorrectHint: {
    fontSize: 16,
    fontWeight: "600",
  },
  choiceChosenCorrect: {
    fontSize: 16,
    fontWeight: "800",
  },
  choiceChosenIncorrect: {
    fontSize: 16,
    textDecorationLine: "line-through",
  },
});
