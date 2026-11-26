package com.sqli.workshop.ddd.connaissance.client.generated.event.producer;

@jakarta.annotation.Generated(value = "io.zenwave360.sdk.plugins.SpringCloudStreams3Plugin", date = "2026-11-24T15:59:09.390153432+01:00")
public class ProducerInMemoryContext {

    public static final ProducerInMemoryContext INSTANCE = new ProducerInMemoryContext();


    private DefaultServiceEventsProducerCaptor defaultServiceEventsProducerCaptor = new DefaultServiceEventsProducerCaptor();

    public <T extends IDefaultServiceEventsProducer> T defaultServiceEventsProducer() {
        return (T) defaultServiceEventsProducerCaptor;
    }

}
