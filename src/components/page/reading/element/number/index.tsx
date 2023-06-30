import { TouchableOpacity, Text, StyleSheet, View, Pressable } from "react-native"
export const ChangNumber = () => {

  return (
    <>
      <NumberList tensent={0} />
      <NumberList tensent={10} />
      <NumberList tensent={20} />
      <NumberList tensent={30} />
      <NumberList tensent={40} />
      <NumberList tensent={50} />
      <NumberList tensent={60} />
      <NumberList tensent={70} />
      <NumberList tensent={80} />
      <NumberList tensent={90} />
      <NumberList tensent={100} />
      <NumberList tensent={110} />
      <NumberList tensent={120} />
      <NumberList tensent={130} />
      <NumberList tensent={140} />
      <NumberList tensent={150} />
    </>
  )
}








const NumberList = ({ tensent }: { tensent: number }) => {

  return (
    <>
      <View style={style.View}>
        <Pressable style={style.TouchableOpacity}>
          <Text>{tensent + 1}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity}>
          <Text>{tensent + 2}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity}>
          <Text>{tensent + 3}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity}>
          <Text>{tensent + 4}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text>{tensent + 5}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text>{tensent + 6}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text>{tensent + 7}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text>{tensent + 8}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text>{tensent + 9}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text>{!tensent ? 10 : tensent + 10}</Text>
        </Pressable>
      </View>
    </>
  )
}

const style = StyleSheet.create({
  View: {
    backgroundColor: 'white',
    paddingRight: 10,
    borderRadius: 5,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  TouchableOpacity: {
    textAlign: 'center',
    padding: 10,
    fontSize: 14,
  },
})